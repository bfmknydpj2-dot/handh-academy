"""Adds printed-paper grain and saves the artwork as WebP."""
import os, pathlib
import numpy as np
from PIL import Image, ImageFilter
here = pathlib.Path(__file__).parent; out = here.parent / 'images' / 'art'; out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)
for f in sorted((here / 'png').glob('*.png')):
    if os.environ.get('ONLY') and f.stem not in os.environ['ONLY'].split(','): continue
    im = Image.open(f).convert('RGBA'); a = np.asarray(im).astype(float); h, w = a.shape[:2]
    fine = rng.normal(0, 1, (h, w)); soft = np.asarray(Image.fromarray((rng.random((h // 5 + 1, w // 5 + 1)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))).astype(float) / 255 - .5
    a[..., :3] = np.clip(a[..., :3] + (fine * 3.2 + soft * 16)[..., None], 0, 255)
    if f.stem.startswith(('skyline', 'strip')): a[-24:, :, :3] = np.asarray(im)[-24:, :, :3]
    Image.fromarray(a.astype('uint8'), 'RGBA').convert('RGBA' if f.stem.startswith(('skyline', 'strip', 'spot')) else 'RGB').save(out / f'{f.stem}.webp', quality=74, method=6)
    print(f.stem, (out / f'{f.stem}.webp').stat().st_size // 1024, 'KB')
