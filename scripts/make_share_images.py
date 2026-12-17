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
def build_flyer():
    W, H = 1080, 1350
    img = backdrop(W, H)
    d = ImageDraw.Draw(img)
    M = 84

    seal = Image.open(os.path.join(ROOT, "public/brand/seal-512.png")).convert("RGBA")
    s = 104
    img.alpha_composite(seal.resize((s, s), Image.LANCZOS), ((W - s) // 2, 76))

    f_org = font(25, "Bold")
    t = "REFORMED CHURCH INTERNATIONAL"
    d.text(((W - text_w(d, t, f_org)) / 2, 198), t, font=f_org, fill=WHITE)

    f_sub = font(16, "SemiBold")
    t2 = "T H Y   W I L L   B E   D O N E"
    d.text(((W - text_w(d, t2, f_sub)) / 2, 234), t2, font=f_sub, fill=BRAND)

    # urgency strip
    f_u = font(19, "Bold")
    u = "REGISTRATION IS NOW OPEN · PLACES ARE LIMITED"
    uw = text_w(d, u, f_u)
    d.rounded_rectangle([(W - uw) / 2 - 26, 288, (W + uw) / 2 + 26, 338],
                        radius=25, fill=GOLD)
    d.text(((W - uw) / 2, 301), u, font=f_u, fill=NAVY_950)

    # headline
    f_kick = font(27, "Bold")
    k = "ANNUAL COUPLES CONFERENCE"
    d.text(((W - text_w(d, k, f_kick)) / 2, 392), k, font=f_kick, fill=BRAND)

    f_big = font(190, "ExtraBold")
    d.text(((W - text_w(d, "2027", f_big)) / 2, 424), "2027", font=f_big, fill=WHITE)

    f_theme = font(50, "SemiBold")
    d.text(((W - text_w(d, "Loving, Leaving", f_theme)) / 2, 648),
           "Loving, Leaving", font=f_theme, fill=WHITE)
    d.text(((W - text_w(d, "and Cleaving", f_theme)) / 2, 706),
           "and Cleaving", font=f_theme, fill=GOLD)

    rule(d, (W - 110) / 2, 768, 110)

    # Facts
    f_fact = font(34, "Bold")
    f_lab = font(16, "SemiBold")
    y = 806
    for val, lab in (("9 – 11 JULY 2027", "THREE DAYS OF WORSHIP & FELLOWSHIP"),
                     ("Clevers Lakeside Resort", "MASVINGO, ZIMBABWE")):
        d.text(((W - text_w(d, lab, f_lab)) / 2, y), lab, font=f_lab,
               fill=(0x8F, 0xA8, 0xC4))
        d.text(((W - text_w(d, val, f_fact)) / 2, y + 24), val, font=f_fact,
               fill=WHITE)
        y += 86

    # Price — a single strip rather than a tall card, so the call to action
    # below it has room. The earlier card overlapped the QR block.
    f_price = font(54, "ExtraBold")
    f_sub = font(19, "SemiBold")
    pw, ph = 620, 112
    px0, py0 = (W - pw) / 2, 962
    translucent(img, lambda dd: dd.rounded_rectangle(
        [px0, py0, px0 + pw, py0 + ph], radius=26,
        fill=(255, 255, 255, 22), outline=(*BRAND, 150), width=3))
    d.text(((W - text_w(d, "USD $200", f_price)) / 2, py0 + 14), "USD $200",
           font=f_price, fill=WHITE)
    sub = "per couple  ·  $100 secures your place"
    d.text(((W - text_w(d, sub, f_sub)) / 2, py0 + 76), sub, font=f_sub,
           fill=GOLD)

    # QR + call to action, along the foot
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q,
                       box_size=10, border=2)
    qr.add_data(f"https://{SITE}/register")
    qr.make(fit=True)
    qim = qr.make_image(fill_color=NAVY_950, back_color="white").convert("RGBA")
    qs = 176
    qim = qim.resize((qs, qs), Image.NEAREST)
    qx, qy = M, H - qs - 72
    d.rounded_rectangle([qx - 14, qy - 14, qx + qs + 14, qy + qs + 14],
                        radius=20, fill=WHITE)
    img.alpha_composite(qim, (qx, qy))

    f_scan = font(34, "ExtraBold")
    f_url = font(24, "Bold")
    f_small = font(19, "SemiBold")
    tx = qx + qs + 46
    d.text((tx, qy + 20), "SCAN TO REGISTER", font=f_scan, fill=GOLD)
    d.text((tx, qy + 68), SITE, font=f_url, fill=WHITE)
    d.text((tx, qy + 106), "Places are limited — register today",
           font=f_small, fill=(0xB8, 0xCC, 0xE2))

    out = os.path.join(ROOT, "public/flyer-1080x1350.png")
    img.convert("RGB").save(out)
    print("wrote", out, img.size)


if __name__ == "__main__":
    build_og()
    build_flyer()
