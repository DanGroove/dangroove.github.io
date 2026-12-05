#!/usr/bin/env python3
"""LinkedIn copy of a résumé PDF: a picture-only cover page in front, the résumé untouched after it.

LinkedIn's Featured card for a PDF shows page 1, filled into a 1.92:1 box (3:2 on phones),
so page 1 is a 1200x627-shaped landscape page carrying the chosen card picture.
The cover has no text layer, so a résumé parser reading this copy starts at the résumé itself.

usage: linkedin_pdf.py RESUME.pdf COVER@2x.png OUT.pdf [--title "..."]
"""
import argparse, io, sys
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

ap = argparse.ArgumentParser()
ap.add_argument('resume'); ap.add_argument('cover'); ap.add_argument('out')
ap.add_argument('--title', default=None, help="defaults to the résumé PDF's own title")
ap.add_argument('--author', default='Danial Endrawes')
a = ap.parse_args()

# 1200 x 627 card at 72 px per inch of page: 12 in x 6.27 in
W, H = 864.0, 864.0 * 627 / 1200
img = ImageReader(a.cover)
iw, ih = img.getSize()
if abs(iw / ih - 1200 / 627) > 0.002:
    sys.exit(f'cover is {iw}x{ih}, expected the 1200:627 shape')

buf = io.BytesIO()
c = canvas.Canvas(buf, pagesize=(W, H), pageCompression=1)
c.drawImage(img, 0, 0, width=W, height=H)  # full bleed, lossless (PNG data kept as Flate)
c.showPage(); c.save()

src = PdfReader(a.resume)
title = a.title or (src.metadata.title if src.metadata and src.metadata.title else 'Danial Endrawes, Résumé')
w = PdfWriter()
w.append(PdfReader(io.BytesIO(buf.getvalue())))
w.append(src)
w.add_metadata({'/Title': title, '/Author': a.author})
with open(a.out, 'wb') as f:
    w.write(f)
print('wrote', a.out)
