"""Build the site's media from the read-only recipe manifest. No preview media is read."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import struct
import subprocess
import zipfile

import numpy as np
import pypdfium2 as pdfium
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
RUN = Path('/home/user/work-build/runs/p5b')
os.environ['TMPDIR'] = str(RUN / 'tmp')
Image.MAX_IMAGE_PIXELS = None
MARKERS = (b'com.anthropic.claude.provided', b'jumdc2pa')


def inspect(path, note=False):
    data = path.read_bytes()
    if any(m in data for m in MARKERS):
        raise ValueError('Content Credential: ' + str(path))
    if note:
        for m in (b'c2pa', b'jumd'):
            if m in data:
                print('Note:', path, 'contains bare', m.decode(), flush=True)
    return data


def check_boxes(data):
    containers = {b'moov', b'trak', b'mdia', b'minf', b'stbl', b'edts', b'dinf', b'udta', b'meta'}
    def walk(start, end):
        while start + 8 <= end:
            size, tag = struct.unpack_from('>I4s', data, start)
            header = 8
            if size == 1:
                size = struct.unpack_from('>Q', data, start + 8)[0]
                header = 16
            if not size:
                size = end - start
            if size < header or start + size > end:
                raise ValueError('Invalid MP4 box')
            if tag == b'uuid':
                raise ValueError('MP4 uuid box')
            if tag in containers:
                walk(start + header + (4 if tag == b'meta' else 0), start + size)
            start += size
    walk(0, len(data))


LUM = np.array([0.299, 0.587, 0.114])


def paint_paper(im, spec):
    """Paint parts of a page back to bare paper. spec: 'fit' box (x0, y0, x1, y1) around them, 'ellipses'
    [cx, cy, rx, ry], 'boxes' [x0, y0, x1, y1] painted whole, 'ink' polygons in which only grey ink is painted."""
    a = np.asarray(im.convert('RGB')).astype(np.float64)
    h, w, _ = a.shape
    shapes, polys = Image.new('L', (w, h), 0), Image.new('L', (w, h), 0)
    d, r = ImageDraw.Draw(shapes), ImageDraw.Draw(polys)
    for cx, cy, rx, ry in spec.get('ellipses', []):
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)
    for box in spec.get('boxes', []):
        d.rectangle(box, fill=255)
    for poly in spec.get('ink', []):
        r.polygon([tuple(p) for p in poly], fill=255)
    x0, y0, x1, y1 = spec['fit']
    shapes = np.asarray(shapes)[y0:y1, x0:x1] > 0
    region = np.asarray(polys)[y0:y1, x0:x1] > 0
    sub = a[y0:y1, x0:x1]
    lum = sub @ LUM
    chroma = sub.max(2) - sub.min(2)
    yy, xx = np.mgrid[0:y1 - y0, 0:x1 - x0] / 100.0
    X = np.stack([np.ones_like(xx), xx, yy, xx * xx, xx * yy, yy * yy], -1).reshape(-1, 6)
    # A smooth paper surface, fitted to the bright, colourless pixels around the parts to paint.
    free = ~(shapes | region) & (chroma < 18)
    use = (free & (lum >= np.percentile(lum[free], 50))).reshape(-1)
    for _ in range(6):
        coef = np.linalg.lstsq(X[use], sub.reshape(-1, 3)[use], rcond=None)[0]
        dev = ((X @ coef).reshape(sub.shape) - sub) @ LUM
        use = free.reshape(-1) & (np.abs(dev.reshape(-1)) < 3)
    # Ink: darker than that surface inside the polygons, never coloured; grown by one pixel.
    grey = chroma < spec.get('chroma', 30)
    ink = region & (dev > spec.get('dark', 4)) & grey
    grow = ink.copy()
    grow[1:] |= ink[:-1]; grow[:-1] |= ink[1:]; grow[:, 1:] |= ink[:, :-1]; grow[:, :-1] |= ink[:, 1:]
    paint = (grow & region & grey) | shapes
    # Known paper: colourless, smooth (no edge), not painted and not faint ink left in the polygons.
    q = np.pad(lum, 1, mode='edge')
    lap = 4 * lum - q[:-2, 1:-1] - q[2:, 1:-1] - q[1:-1, :-2] - q[1:-1, 2:]
    known = ~paint & (chroma < 18) & (np.abs(lap) < 6) & ~(region & (dev > 2.5))
    fill = np.where(known[..., None], sub, 0.0)
    fill[~known] = sub.reshape(-1, 3)[known.reshape(-1)].mean(0)
    for _ in range(spec.get('steps', 4000)):
        q = np.pad(fill, ((1, 1), (1, 1), (0, 0)), mode='edge')
        fill = np.where(known[..., None], fill, (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) / 4)
    # The paper's own fine grain, measured on known paper, laid over the painted pixels.
    inner = known.copy()
    inner[1:] &= known[:-1]; inner[:-1] &= known[1:]; inner[:, 1:] &= known[:, :-1]; inner[:, :-1] &= known[:, 1:]
    q = np.pad(lum, 1, mode='edge')
    sigma = float((lum - (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) / 4)[inner].std() / np.sqrt(1.25))
    grain = np.random.default_rng(spec.get('seed', 0)).normal(0, sigma, lum.shape)
    out = a.copy()
    out[y0:y1, x0:x1][paint] = (fill + grain[..., None])[paint]
    return Image.fromarray(np.clip(np.round(out), 0, 255).astype(np.uint8))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True, type=Path)
    out = ap.parse_args().out.resolve()
    allowed = Path('/home/user/work-build').resolve()
    if allowed not in out.parents:
        raise ValueError('Output must be a child of /home/user/work-build/')
    manifest = json.loads((ROOT / 'sources.json').read_text())
    source = lambda e: Path(manifest['root']) / e['from']
    inputs = {source(e) for e in manifest['pdfs']}
    inputs.update(source(e) for group in ('pictures', 'clips', 'files', 'copies') for e in manifest.get(group, {}).values())
    inputs.update(p for p in (ROOT / 'pieces').rglob('*') if p.is_file())
    # Complete preflight before emptying the output or creating a scratch file.
    for p in sorted(inputs):
        inspect(p, note=True)
    out.mkdir(parents=True, exist_ok=True)
    for p in out.iterdir():
        # The managed workspace mounts these read-only control directories.
        if p.name in {'.agents', '.aws', '.codex', '.git'}:
            continue
        if p.is_dir() and not p.is_symlink():
            shutil.rmtree(p)
        else:
            p.unlink()
    scratch = RUN / 'tmp' / 'media'
    scratch.mkdir(parents=True, exist_ok=True)
    index = {}

    def save(im, name, settings):
        rgba = im.convert('RGBA')
        white = Image.new('RGBA', rgba.size, 'white')
        white.alpha_composite(rgba)
        im = white.convert('RGB')
        w, h = im.size
        if 'size' in settings:
            target = tuple(settings['size'])
            if target[0] > w or target[1] > h:
                raise ValueError('Would upscale ' + name)
        else:
            k = min(1, settings['wide'] / w if 'wide' in settings else settings.get('long', max(w, h)) / max(w, h))
            target = (round(w * k), round(h * k))
        if target != im.size:
            im = im.resize(target, Image.Resampling.LANCZOS)
        dest = out / (name + '.webp')
        im.save(dest, 'WEBP', quality=settings['q'], method=settings['method'])
        index[name] = {'w': im.width, 'h': im.height, 'kb': dest.stat().st_size // 1024}
        print(name, index[name], flush=True)

    def render(entry, settings, page):
        if settings.get('render', 'pdfium') == 'poppler':
            dest = scratch / 'page'
            scaling = ['-scale-to-x', str(settings['wide']), '-scale-to-y', '-1'] if 'wide' in settings else ['-scale-to', str(settings['long'])]
            subprocess.run(['pdftocairo', '-png', '-singlefile', '-f', str(page), '-l', str(page), *scaling, str(source(entry)), str(dest)], check=True)
            return Image.open(dest.with_suffix('.png')).copy()
        doc = pdfium.PdfDocument(str(source(entry)))
        pg = doc[page - 1]
        w, h = pg.get_size()
        scale = settings['wide'] / w if 'wide' in settings else settings.get('long', max(w, h)) / max(w, h)
        im = pg.render(scale=scale, draw_annots=settings.get('annots', True)).to_pil().copy()
        pg.close()
        doc.close()
        return im

    for entry in manifest['pdfs']:
        settings = {**manifest['recipes'][entry['recipe']], **entry}
        with pdfium.PdfDocument(str(source(entry))) as doc:
            pages = range(1, len(doc) + 1) if entry['pages'] == 'all' else entry['pages']
        for page in pages:
            save(render(entry, settings, page), entry['prefix'] + '-p' + str(page).zfill(entry['pad']), settings)
    for name, entry in manifest['pictures'].items():
        settings = {**manifest['recipes'][entry['recipe']], **entry}
        if 'page' in entry:
            im = render(entry, settings, entry['page'])
        elif 'time' in entry:
            raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(entry['time']), '-i', str(source(entry)), '-frames:v', '1', '-vf', 'scale=in_color_matrix=' + settings.get('matrix', 'bt709') + ':in_range=tv:out_range=pc', '-f', 'image2pipe', '-vcodec', 'png', '-threads', '1', '-'])
            im = Image.open(io.BytesIO(raw))
        else:
            im = Image.open(source(entry))
        if 'paint' in entry and 'paper' in entry['paint']:
            im = paint_paper(im, entry['paint']['paper'])
        elif 'paint' in entry:
            im = im.convert('RGB')
            x0, y0, x1, y1 = entry['paint']['box']
            px = im.load()
            for x in range(x0, x1):
                a, b = px[x, 949], px[x, 1039]
                for y in range(y0, y1):
                    k = (y - 949) / (1039 - 949)
                    px[x, y] = tuple(round(u + (v - u) * k) for u, v in zip(a, b))
        save(im, name, settings)
    for name, entry in manifest['clips'].items():
        settings = manifest['recipes'][entry['recipe']]
        length = [] if entry['length'] == 'all' else ['-t', str(entry['length'])]
        filters = ['scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bitexact'] if entry.get('matrix') == 'bt601' else []
        if 'wide' in entry:
            filters.append('scale=' + str(entry['wide']) + ':-2:flags=lanczos')
        matrix = ['-vf', ','.join(filters)] if filters else []
        sound = ['-map', '0:a:0', '-c:a', 'aac', '-b:a', settings['audio_rate']] if settings.get('audio') == 'aac' else ['-an']
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(entry['start']), '-i', str(source(entry)), *length, '-map', '0:v:0', '-map_metadata', '-1', *sound, *matrix, '-c:v', settings['codec'], '-preset', settings['preset'], '-crf', str(settings['crf']), '-profile:v', settings['profile'], '-pix_fmt', settings['pix_fmt'], '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', str(out / name)], check=True)
        print(name, flush=True)
    for name, entry in manifest.get('files', {}).items():
        # Lottie animations: read from Dan's zip, written as compact JSON.
        with zipfile.ZipFile(source(entry)) as z:
            data = json.loads(z.read(entry['member']))
        (out / name).write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False))
        print(name, flush=True)
    for name, entry in manifest.get('copies', {}).items():
        # Copied byte for byte: see-through loops and their stills, made elsewhere and checked against their checksums.
        data = source(entry).read_bytes()
        if hashlib.sha256(data).hexdigest() != entry['sha256']:
            raise ValueError('Checksum does not match: ' + name)
        (out / name).write_bytes(data)
        if entry.get('picture'):
            with Image.open(out / name) as im:
                index[name.rsplit('.', 1)[0]] = {'w': im.width, 'h': im.height, 'kb': len(data) // 1024}
        print(name, flush=True)
    subprocess.run(['node', str(ROOT / 'tools' / 'shots.mjs'), str(scratch)], check=True)
    for name, entry in manifest['shots'].items():
        save(Image.open(scratch / (name + '.png')), name, manifest['recipes'][entry['recipe']])
    (out / 'index.json').write_text(json.dumps(index, indent=1) + '\n')
    for p in out.iterdir():
        if not p.is_file():
            continue
        data = inspect(p, note=True)
        if p.suffix == '.webp':
            # Only picture data: an animation's frames (ANMF) hold the same picture chunks after a 16-byte header.
            def chunks(pos, end, allowed):
                while pos + 8 <= end:
                    tag = data[pos:pos + 4]
                    if tag not in allowed:
                        raise ValueError('Unexpected WebP chunk: ' + str(p) + ' ' + repr(tag))
                    size = struct.unpack_from('<I', data, pos + 4)[0]
                    if tag == b'ANMF':
                        chunks(pos + 8 + 16, pos + 8 + size, (b'VP8 ', b'VP8L', b'ALPH'))
                    pos += 8 + size + (size % 2)
            chunks(12, len(data), (b'VP8 ', b'VP8L', b'VP8X', b'ALPH', b'ICCP', b'ANIM', b'ANMF'))
        if p.suffix == '.mp4':
            check_boxes(data)
    print('Made', len(index), 'pictures,', len(manifest['clips']), 'clips and', len(manifest.get('files', {})), 'files; labels/chunks checked.', flush=True)


if __name__ == '__main__':
    main()
