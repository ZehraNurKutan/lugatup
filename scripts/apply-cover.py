from pathlib import Path
import shutil

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(r"C:\Users\MHD\Pictures\Screenshots\Screenshot 2026-12-22 225156.png")
RES = ROOT / "resources"
PUBLIC = ROOT / "public"
MAROON = (91, 37, 40)

RES.mkdir(exist_ok=True)
PUBLIC.mkdir(exist_ok=True)

cover = Image.open(SOURCE).convert("RGB")
shutil.copyfile(SOURCE, RES / "cover-source.png")
cover.save(RES / "cover.png")
cover.save(PUBLIC / "cover.png")

width, height = cover.size
front = cover.crop((width - height, 0, width, height))
icon = front.resize((1024, 1024), Image.Resampling.LANCZOS)
icon.save(RES / "icon.png")
icon.resize((192, 192), Image.Resampling.LANCZOS).save(PUBLIC / "icon-192.png")
icon.resize((512, 512), Image.Resampling.LANCZOS).save(PUBLIC / "icon-512.png")
icon.resize((64, 64), Image.Resampling.LANCZOS).save(PUBLIC / "favicon.png")

splash = Image.new("RGB", (2732, 2732), MAROON)
cover_w = int(2732 * 0.86)
cover_h = int(cover_w * height / width)
fitted = cover.resize((cover_w, cover_h), Image.Resampling.LANCZOS)
splash.paste(fitted, ((2732 - cover_w) // 2, (2732 - cover_h) // 2))
splash.save(RES / "splash.png")

print("cover assets ready", cover.size)
