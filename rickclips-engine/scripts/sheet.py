import sys, os
from PIL import Image
d = sys.argv[1]; out = sys.argv[2]
files = sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
if not files: print('no frames'); sys.exit(1)
cols = 5
rows = (len(files) + cols - 1) // cols
tw, th = 216, 384
sheet = Image.new('RGB', (cols * tw, rows * th), '#111')
for i, f in enumerate(files):
    im = Image.open(os.path.join(d, f)).resize((tw, th))
    sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
sheet.save(out, quality=88)
print(out, len(files), 'tiles')
