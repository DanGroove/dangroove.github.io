"""Build the site's media from the read-only recipe manifest. No preview media is read."""
import argparse
import io
import json
import os
from pathlib import Path
import shutil
import struct
import subprocess

import pypdfium2 as pdfium
from PIL import Image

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
    inputs.update(source(e) for group in ('pictures', 'clips') for e in manifest[group].values())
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
        im = pg.render(scale=scale).to_pil().copy()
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
        if 'paint' in entry:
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
        matrix = ['-vf', 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bitexact'] if entry.get('matrix') == 'bt601' else []
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(entry['start']), '-i', str(source(entry)), *length, '-map', '0:v:0', '-map_metadata', '-1', '-an', *matrix, '-c:v', settings['codec'], '-preset', settings['preset'], '-crf', str(settings['crf']), '-profile:v', settings['profile'], '-pix_fmt', settings['pix_fmt'], '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', str(out / name)], check=True)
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
            pos = 12
            while pos + 8 <= len(data):
                tag = data[pos:pos + 4]
                if tag not in (b'VP8 ', b'VP8L', b'VP8X', b'ALPH', b'ICCP'):
                    raise ValueError('Unexpected WebP chunk: ' + str(p) + ' ' + repr(tag))
                size = struct.unpack_from('<I', data, pos + 4)[0]
                pos += 8 + size + (size % 2)
        if p.suffix == '.mp4':
            check_boxes(data)
    print('Made', len(index), 'pictures and', len(manifest['clips']), 'clips; labels/chunks checked.', flush=True)


if __name__ == '__main__':
    main()
