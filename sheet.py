import sys
from PIL import Image
import glob, os

src = sys.argv[1] if len(sys.argv) > 1 else 'stills'
out = sys.argv[2] if len(sys.argv) > 2 else 'stills/sheet.jpg'
files = sorted(glob.glob(os.path.join(src, 'f*.jpg')))
if not files:
    print('no frames in', src); sys.exit(1)
cols, tile = 4, 270
rows = (len(files) + cols - 1) // cols
Wt, Ht = tile * 1080 // 1920, tile
sheet = Image.new('RGB', (cols * Wt, rows * Ht), (18, 14, 22))
for i, fp in enumerate(files):
    im = Image.open(fp).resize((Wt, Ht - 18))
    x, y = (i % cols) * Wt, (i // cols) * Ht
    sheet.paste(im, (x, y + 18))
sheet.save(out, quality=88)
print('sheet:', out, sheet.size, len(files), 'frames')
