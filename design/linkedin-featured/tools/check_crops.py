# Desktop and phone views exactly as LinkedIn crops them (measured 12-05):
# desktop box aspect-ratio 1.92/1, object-fit cover, centred; phone box 240x160, cover, centred, white 37.6px icon tile bottom-right.
import sys
from PIL import Image, ImageDraw
src = sys.argv[1]; out = sys.argv[2]
ids = ['map-resume','map-portfolio','dig-resume','dig-portfolio','credits-resume','credits-portfolio']
def cover(im, bw, bh):
    W, H = im.size; s = max(bw / W, bh / H)
    r = im.resize((round(W * s), round(H * s)), Image.LANCZOS)
    x = (r.width - bw) // 2; y = (r.height - bh) // 2
    return r.crop((x, y, x + bw, y + bh))
dw, dh = 455, round(455 / 1.92)   # desktop card (Dan's screenshot width)
pw, ph = 480, 320                 # phone card at 2x
sheet = Image.new('RGB', (40 + 2 * (dw + 30) + 2 * (pw + 30), 30 + 3 * (max(dh, ph) + 30)), (243, 242, 239))
d = ImageDraw.Draw(sheet)
for i, id in enumerate(ids):
    im = Image.open(f'{src}/{id}@2x.png').convert('RGB')
    row, col = i // 2, i % 2
    y = 30 + row * (max(dh, ph) + 30)
    sheet.paste(cover(im, dw, dh), (20 + col * (dw + 30), y))
    ph_img = cover(im, pw, ph)
    pd = ImageDraw.Draw(ph_img)
    t = round(37.6 * 2)
    pd.rounded_rectangle((pw - t, ph - t, pw + 20, ph + 20), radius=16, fill=(255, 255, 255))
    pd.rectangle((pw - t, ph - t, pw - t + 16, ph), fill=(255, 255, 255)); pd.rectangle((pw - t, ph - t, pw, ph - t + 16), fill=(255, 255, 255))
    sheet.paste(ph_img, (20 + 2 * (dw + 30) + 20 + col * (pw + 30), y))
sheet.save(out)
print(sheet.size)
