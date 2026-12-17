#!/usr/bin/env python3
"""
Generates the social share card and the marketing flyer.

  python3 scripts/make_share_images.py

Outputs
  public/og.png              1200x630  — Open Graph / WhatsApp / X preview
  public/flyer-1080x1350.png 1080x1350 — portrait flyer for social posting

Static PNGs rather than a runtime image route on purpose: WhatsApp,
Facebook and X fetch share images with short timeouts and cache them hard,
so a file that is simply there beats one that has to be rendered.

Type is set in Montserrat, the site's own typeface, so the artwork and the
website read as one thing.
"""

import math
import os
import qrcode
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

NAVY_950 = (0x0C, 0x19, 0x30)
NAVY_900 = (0x14, 0x29, 0x43)
BRAND    = (0x25, 0xBA, 0xEC)
BRAND_D  = (0x12, 0x9A, 0xC9)
GOLD     = (0xE8, 0xB4, 0x4A)
WHITE    = (255, 255, 255)

SITE = "rci-couplesconference2027.com"


def font(size, weight="Bold"):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


def text_w(draw, s, f):
    return draw.textbbox((0, 0), s, font=f)[2]


def vertical_gradient(size, top, bottom):
    w, h = size
    base = Image.new("RGB", (1, h))
    px = base.load()
    for y in range(h):
        t = y / max(1, h - 1)
        px[0, y] = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
    return base.resize((w, h), Image.BILINEAR).convert("RGBA")


def glow(canvas, cx, cy, radius, colour, strength=0.5):
    """Soft radial light, drawn small and scaled up so it stays cheap."""
    S = 64
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(S // 2, 0, -1):
        a = int(255 * strength * (1 - i / (S / 2)) ** 2)
        d.ellipse([S / 2 - i, S / 2 - i, S / 2 + i, S / 2 + i],
                  fill=(*colour, a))
    layer = layer.resize((radius * 2, radius * 2), Image.BICUBIC)
    canvas.alpha_composite(layer, (cx - radius, cy - radius))


def rings(size, ring_r, lw, colour_a=BRAND, colour_b=WHITE, alpha=255):
    """The two interlocking rings used as the event's mark."""
    S = 4
    layer = Image.new("RGBA", (size * S, size * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    R, L = ring_r * S, lw * S
    cx, cy = size * S / 2, size * S / 2
    dx = R * 0.75
    for off, col in ((-dx, colour_a), (dx, colour_b)):
        d.ellipse([cx + off - R, cy - R, cx + off + R, cy + R],
                  outline=(*col, alpha), width=int(L))
    # redraw the leading arc of the left ring so they interlock
    d.arc([cx - dx - R, cy - R, cx - dx + R, cy + R], -72, 72,
          fill=(*colour_a, alpha), width=int(L))
    return layer.resize((size, size), Image.LANCZOS)


def backdrop(w, h):
    img = vertical_gradient((w, h), NAVY_900, NAVY_950)
    glow(img, int(w * 0.80), int(h * 0.12), int(w * 0.42), BRAND, 0.28)
    glow(img, int(w * 0.08), int(h * 0.92), int(w * 0.36), BRAND_D, 0.20)
    # faint ring motif, bottom-right
    img.alpha_composite(
        rings(int(w * 0.52), int(w * 0.14), int(w * 0.013), BRAND, WHITE, 26),
        (int(w * 0.60), int(h * 0.42)),
    )
    return img


def translucent(img, fn):
    """
    Draw translucent shapes correctly.

    ImageDraw on an RGBA image REPLACES pixels, alpha included, so a fill of
    (255,255,255,18) lands as a near-opaque white block rather than a faint
    tint. Drawing onto a separate transparent layer and compositing it blends
    properly.
    """
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    fn(ImageDraw.Draw(layer))
    img.alpha_composite(layer)


def rule(d, x, y, w, colour=GOLD, h=5):
    d.rounded_rectangle([x, y, x + w, y + h], radius=h // 2, fill=colour)


# ----------------------------------------------------------------------
# Open Graph card — 1200x630
# ----------------------------------------------------------------------
def build_og():
    W, H = 1200, 630
    img = backdrop(W, H)
    d = ImageDraw.Draw(img)
    M = 72

    seal = Image.open(os.path.join(ROOT, "public/brand/seal-512.png")).convert("RGBA")
    s = 74
    img.alpha_composite(seal.resize((s, s), Image.LANCZOS), (M, 52))

    f_org = font(21, "Bold")
    f_sub = font(14, "SemiBold")
    d.text((M + s + 20, 60), "REFORMED CHURCH INTERNATIONAL", font=f_org, fill=WHITE)
    d.text((M + s + 22, 92), "T H Y   W I L L   B E   D O N E", font=f_sub, fill=BRAND)

    rule(d, M, 172, 92)

    f_kick = font(23, "Bold")
    d.text((M, 196), "ANNUAL COUPLES CONFERENCE", font=f_kick, fill=BRAND)

    f_h1 = font(102, "ExtraBold")
    d.text((M - 5, 232), "2027", font=f_h1, fill=WHITE)

    f_theme = font(37, "SemiBold")
    d.text((M, 352), "Loving, Leaving", font=f_theme, fill=WHITE)
    d.text((M, 396), "and Cleaving", font=f_theme, fill=GOLD)

    # facts
    f_fact = font(23, "Bold")
    f_lab = font(13, "SemiBold")
    d.text((M, 452), "THREE DAYS  ·  MASVINGO, ZIMBABWE", font=f_lab,
           fill=(0x8F, 0xA8, 0xC4))
    d.text((M, 472), "9 – 11 July 2027", font=f_fact, fill=WHITE)
    d.text((M, 504), "Clevers Lakeside Resort", font=f_fact, fill=WHITE)

    # price card
    f_p = font(58, "ExtraBold")
    f_pl = font(16, "SemiBold")
    pw, ph = 322, 172
    px0, py0 = W - M - pw, 196
    translucent(img, lambda dd: dd.rounded_rectangle(
        [px0, py0, px0 + pw, py0 + ph], radius=26,
        fill=(255, 255, 255, 20), outline=(*BRAND, 150), width=2))
    d.text((px0 + 30, py0 + 24), "FROM", font=f_pl, fill=BRAND)
    d.text((px0 + 28, py0 + 48), "USD $200", font=f_p, fill=WHITE)
    d.text((px0 + 30, py0 + 118), "per couple", font=f_pl, fill=(0xB8, 0xCC, 0xE2))
    d.text((px0 + 30, py0 + 140), "$100 secures your place", font=f_pl, fill=GOLD)

    # footer bar
    translucent(img, lambda dd: dd.rectangle([0, H - 78, W, H],
                                             fill=(255, 255, 255, 16)))
    f_url = font(26, "Bold")
    d.text((M, H - 54), SITE, font=f_url, fill=WHITE)
    f_cta = font(18, "Bold")
    cta = "REGISTER NOW"
    cw = text_w(d, cta, f_cta)
    d.rounded_rectangle([W - M - cw - 48, H - 58, W - M, H - 20],
                        radius=19, fill=BRAND)
    d.text((W - M - cw - 24, H - 49), cta, font=f_cta, fill=NAVY_950)

    out = os.path.join(ROOT, "public/og.png")
    img.convert("RGB").save(out, optimize=False)
    print("wrote", out, img.size)


# ----------------------------------------------------------------------
# Flyer — 1080x1350
# ----------------------------------------------------------------------
def duotone(im, shadow=(0x0A, 0x16, 0x2C), light=(0x7F, 0xC9, 0xE8)):
    """Map a photo onto the brand's two tones so type sits on it cleanly."""
    g = im.convert("L")
    lut = []
    for ch in range(3):
        lut += [int(shadow[ch] + (light[ch] - shadow[ch]) * (i / 255)) for i in range(256)]
    return g.convert("RGB").point(lut).convert("RGBA")


def cover(im, w, h, focus_y=0.42, zoom=1.0):
    """Scale-and-crop to fill, keeping the chosen horizontal band of faces."""
    sw, sh = im.size
    scale = max(w / sw, h / sh) * zoom
    im = im.resize((int(sw * scale) + 1, int(sh * scale) + 1), Image.LANCZOS)
    sw, sh = im.size
    top = max(0, min(sh - h, int(sh * focus_y - h / 2)))
    left = max(0, (sw - w) // 2)
    return im.crop((left, top, left + w, top + h))


def build_flyer():
    W, H = 1080, 1350
    M = 76
    PHOTO_H = 880

    img = Image.new("RGBA", (W, H), NAVY_950 + (255,))

    # --- Photography, full bleed across the top -----------------------
    photo = Image.open(
        os.path.join(ROOT, "public/images/highlights-2026/group-six.webp")
    ).convert("RGB")
    shot = duotone(cover(photo, W, PHOTO_H, focus_y=0.40, zoom=1.22))
    # a touch of real colour back, so faces stay human
    shot = Image.blend(shot, cover(photo, W, PHOTO_H, focus_y=0.40, zoom=1.22).convert("RGBA"), 0.34)
    img.paste(shot, (0, 0))

    # Scrim: clear at the top, solid navy by the time type begins.
    scrim = Image.new("RGBA", (W, PHOTO_H), (0, 0, 0, 0))
    sp = scrim.load()
    for y in range(PHOTO_H):
        t = y / (PHOTO_H - 1)
        # gentle at first, then hard — keeps the faces visible
        a = int(255 * min(1.0, max(0.0, (t - 0.26) / 0.62) ** 1.35))
        top_a = int(150 * max(0.0, 1 - t / 0.30))
        for x in range(W):
            sp[x, y] = NAVY_950 + (max(a, top_a),)
    img.alpha_composite(scrim)

    d = ImageDraw.Draw(img)

    # --- Masthead -----------------------------------------------------
    seal = Image.open(os.path.join(ROOT, "public/brand/seal-512.png")).convert("RGBA")
    ss = 62
    img.alpha_composite(seal.resize((ss, ss), Image.LANCZOS), (M, 62))
    f_org = font(19, "Bold")
    f_tag = font(12, "SemiBold")
    d.text((M + ss + 16, 70), "REFORMED CHURCH INTERNATIONAL", font=f_org, fill=WHITE)
    d.text((M + ss + 17, 96), "T H Y   W I L L   B E   D O N E", font=f_tag, fill=BRAND)

    # Registration-open flag, top right
    f_flag = font(14, "ExtraBold")
    flag = "REGISTRATION OPEN"
    fw = text_w(d, flag, f_flag)
    d.rounded_rectangle([W - M - fw - 36, 70, W - M, 112], radius=21, fill=GOLD)
    d.text((W - M - fw - 18, 83), flag, font=f_flag, fill=NAVY_950)

    # --- Hero type, left aligned, overlapping the photograph ----------
    f_kick = font(21, "ExtraBold")
    d.text((M, 606), "ANNUAL COUPLES CONFERENCE  ·  2027", font=f_kick, fill=BRAND)

    f_hero = font(126, "ExtraBold")
    lines = [("LOVING,", WHITE), ("LEAVING", WHITE), ("& CLEAVING", GOLD)]
    y = 648
    for text, colour in lines:
        d.text((M - 7, y), text, font=f_hero, fill=colour)
        y += 118

    # --- Facts rail ---------------------------------------------------
    rail_y = 1036
    d.line([(M, rail_y), (W - M, rail_y)], fill=(*BRAND, 110), width=2)

    f_lab = font(14, "SemiBold")
    f_val = font(30, "Bold")
    d.text((M, rail_y + 24), "WHEN", font=f_lab, fill=(0x8F, 0xA8, 0xC4))
    d.text((M, rail_y + 46), "9 – 11 July 2027", font=f_val, fill=WHITE)

    cx = M + 388
    d.text((cx, rail_y + 24), "WHERE", font=f_lab, fill=(0x8F, 0xA8, 0xC4))
    d.text((cx, rail_y + 46), "Clevers Lakeside Resort", font=f_val, fill=WHITE)
    d.text((cx, rail_y + 82), "Masvingo, Zimbabwe", font=f_lab, fill=(0x8F, 0xA8, 0xC4))

    # --- Price + QR ---------------------------------------------------
    f_price = font(76, "ExtraBold")
    f_psub = font(19, "SemiBold")
    py = 1176
    d.text((M - 4, py), "USD $200", font=f_price, fill=WHITE)
    d.text((M, py + 82), "per couple  ·  ", font=f_psub, fill=(0xB8, 0xCC, 0xE2))
    off = text_w(d, "per couple  ·  ", f_psub)
    d.text((M + off, py + 82), "$100 secures your place", font=f_psub, fill=GOLD)

    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q,
                       box_size=10, border=2)
    qr.add_data(f"https://{SITE}/register")
    qr.make(fit=True)
    qs = 150
    qim = qr.make_image(fill_color=NAVY_950, back_color="white").convert("RGBA")
    qim = qim.resize((qs, qs), Image.NEAREST)
    qx, qy = W - M - qs, py + 12
    d.rounded_rectangle([qx - 12, qy - 12, qx + qs + 12, qy + qs + 12],
                        radius=18, fill=WHITE)
    img.alpha_composite(qim, (qx, qy))
    f_scan = font(13, "ExtraBold")
    sc = "SCAN TO REGISTER"
    d.text((qx + (qs - text_w(d, sc, f_scan)) / 2, qy - 36), sc,
           font=f_scan, fill=GOLD)

    # --- Foot ---------------------------------------------------------
    f_url = font(22, "Bold")
    d.text((M, H - 62), SITE, font=f_url, fill=(0xB8, 0xCC, 0xE2))

    out = os.path.join(ROOT, "public/flyer-1080x1350.png")
    img.convert("RGB").save(out)
    print("wrote", out, img.size)


if __name__ == "__main__":
    build_og()
    build_flyer()
