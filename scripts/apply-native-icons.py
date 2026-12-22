from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ICON = Image.open(ROOT / "resources" / "icon.png").convert("RGBA")
COVER = Image.open(ROOT / "resources" / "cover.png").convert("RGB")
MAROON = (91, 37, 40)

ANDROID_LAUNCHER = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}
ANDROID_FOREGROUND = {
    "mipmap-mdpi": 108,
    "mipmap-hdpi": 162,
    "mipmap-xhdpi": 216,
    "mipmap-xxhdpi": 324,
    "mipmap-xxxhdpi": 432,
}


def save_resized(image: Image.Image, path: Path, size: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.resize((size, size), Image.Resampling.LANCZOS).save(path)


def padded_foreground(size: int) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (*MAROON, 255))
    inner = int(size * 0.78)
    icon = ICON.resize((inner, inner), Image.Resampling.LANCZOS)
    offset = (size - inner) // 2
    canvas.paste(icon, (offset, offset), icon)
    return canvas


def splash_for(width: int, height: int) -> Image.Image:
    canvas = Image.new("RGB", (width, height), MAROON)
    cover_w = int(width * 0.88)
    cover_h = int(cover_w * COVER.height / COVER.width)
    if cover_h > int(height * 0.72):
        cover_h = int(height * 0.72)
        cover_w = int(cover_h * COVER.width / COVER.height)
    fitted = COVER.resize((cover_w, cover_h), Image.Resampling.LANCZOS)
    canvas.paste(fitted, ((width - cover_w) // 2, (height - cover_h) // 2))
    return canvas


res = ROOT / "android" / "app" / "src" / "main" / "res"
for folder, size in ANDROID_LAUNCHER.items():
    save_resized(ICON, res / folder / "ic_launcher.png", size)
    save_resized(ICON, res / folder / "ic_launcher_round.png", size)
for folder, size in ANDROID_FOREGROUND.items():
    padded_foreground(size).save(res / folder / "ic_launcher_foreground.png")

for splash_path in res.rglob("splash.png"):
    with Image.open(splash_path) as current:
        width, height = current.size
    splash_for(width, height).save(splash_path)

ios_icon = ROOT / "ios" / "App" / "App" / "Assets.xcassets" / "AppIcon.appiconset" / "AppIcon-512@2x.png"
ICON.resize((1024, 1024), Image.Resampling.LANCZOS).convert("RGB").save(ios_icon)
ios_splash_dir = ROOT / "ios" / "App" / "App" / "Assets.xcassets" / "Splash.imageset"
splash = splash_for(2732, 2732)
for splash_path in ios_splash_dir.glob("*.png"):
    splash.save(splash_path)

print("native cover icons applied")
