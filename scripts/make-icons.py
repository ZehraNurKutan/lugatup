from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "resources"
PUBLIC = ROOT / "public"
RES.mkdir(exist_ok=True)


def draw_icon(size: int) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    radius = int(size * 0.25)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=(88, 204, 2, 255))

    book_left = int(size * 0.25)
    book_top = int(size * 0.22)
    book_right = int(size * 0.75)
    book_bottom = int(size * 0.78)
    book_radius = int(size * 0.12)
    draw.rounded_rectangle(
        (book_left, book_top, book_right, book_bottom),
        radius=book_radius,
        fill=(255, 255, 255, 255),
    )
    spine_right = book_left + int(size * 0.12)
    draw.rounded_rectangle(
        (book_left, book_top, spine_right, book_bottom),
        radius=int(size * 0.06),
        fill=(70, 163, 2, 255),
    )

    eye_r = max(2, int(size * 0.045))
    eye_y = int(size * 0.47)
    for eye_x in (int(size * 0.47), int(size * 0.66)):
        draw.ellipse((eye_x - eye_r, eye_y - eye_r, eye_x + eye_r, eye_y + eye_r), fill=(60, 60, 60, 255))

    smile_box = (
        int(size * 0.45),
        int(size * 0.54),
        int(size * 0.68),
        int(size * 0.68),
    )
    draw.arc(smile_box, start=20, end=160, fill=(60, 60, 60, 255), width=max(2, int(size * 0.04)))
    return img


def draw_splash(size: int = 2732) -> Image.Image:
    img = Image.new("RGB", (size, size), (88, 204, 2))
    icon = draw_icon(int(size * 0.28))
    offset = ((size - icon.width) // 2, (size - icon.height) // 2)
    img.paste(icon, offset, icon)
    return img


icon = draw_icon(1024)
icon.save(RES / "icon.png")
draw_splash().save(RES / "splash.png")
icon.resize((192, 192), Image.Resampling.LANCZOS).save(PUBLIC / "icon-192.png")
icon.resize((512, 512), Image.Resampling.LANCZOS).save(PUBLIC / "icon-512.png")
print("icons ready")
