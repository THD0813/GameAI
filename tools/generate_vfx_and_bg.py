"""
Generates:
1. Bending VFX Sprite Sheet (`assets/vfx/bending_vfx_sheet.png`, 10 rows x 8 frames, 128x128):
   - Row 0: air_slash (Chém Gió Lưỡi Liềm)
   - Row 1: air_tornado (Lốc Xoáy Phong Thuật)
   - Row 2: water_whip_proj (Sóng Thủy Kích / Roi Nước)
   - Row 3: ice_shards (Mưa Băng Cực Nam)
   - Row 4: earth_boulder (Cột Đá & Nham Thạch Thổ Quốc)
   - Row 5: fire_arc (Hỏa Long Cước / Lưỡi Lửa)
   - Row 6: enemy_fireball (Cầu Lửa Hỏa Quốc)
   - Row 7: zuko_twin_wave (Song Viêm Trảm Hoàng Tử Zuko)
   - Row 8: hit_burst (Tia Nổ Chiêu Thức)
   - Row 9: spirit_heal_orb (Hào Quang Linh Khí & Hồi Phục)
2. Multi-layer 2D Anime Side-Scrolling Parallax Backgrounds (`assets/backgrounds/*.png`):
   - `bg_01_sky_aurora.png` (1280x720 seamless sky + moon + aurora)
   - `bg_02_glaciers_far.png` (1280x720 transparent cel-shaded glaciers + glowing Iceberg beam)
   - `bg_03_ice_cliffs_ships.png` (1280x720 transparent jagged ice arches + distant Fire Nation cruisers)
   - `bg_04_water_tribe_props.png` (1280x720 transparent igloos, watchtowers, blue banners, ice totems)
   - `tiles_and_props_sheet.png` (512x512 tileset: snow ground, ice bridge, ironclad steel deck, crate, barrel, spirit shrine, healing prune, chi orb)
3. Elemental HUD Icons (`assets/ui/elements_sheet.png`, 5 icons x 64x64: Air, Water, Earth, Fire, Avatar Mandala)
"""

import math
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFilter
from cel_renderer import (
    CelFrame,
    apply_anime_ink_outline,
    darken,
    hex_rgba,
    lerp,
    lighten,
    pack_spritesheet,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_VFX = os.path.join(ROOT, "assets", "vfx")
OUT_BG = os.path.join(ROOT, "assets", "backgrounds")
OUT_UI = os.path.join(ROOT, "assets", "ui")


def render_vfx_frame(vfx_name: str, f: int, total: int = 8) -> Image.Image:
    cf = CelFrame(128, 128, ss=3)
    u = f / max(1, total - 1)
    phase = (f / total) * math.tau
    cx, cy = 64.0, 64.0

    if vfx_name == "air_slash":
        # Crescent wind blade flying right!
        cf.ribbon_arc((cx - 10 + u * 8, cy), 38, 46, -72, 72, 16.0 - u * 3, hex_rgba("#38bdf8", 215), hex_rgba("#f0f9ff", 250), layer="fg")
        cf.ribbon_arc((cx - 22, cy), 28, 34, -55, 55, 8.0, hex_rgba("#bae6fd", 160), None, layer="bg")
        for i in range(4):
            wy = cy - 26 + i * 17 + math.sin(phase + i) * 4
            cf.d_fg.line(cf.pts([(24, wy), (62 + i * 6, wy)]), fill=hex_rgba("#e0f2fe", 190), width=int(cf.ss * 2.0))

    elif vfx_name == "air_tornado":
        # Towering swirling cyclone funnel!
        for band in range(7):
            v = band / 6.0
            by = lerp(114.0, 18.0, v)
            bw = lerp(12.0, 42.0, v) + math.sin(phase + band * 0.9) * 4.0
            ang = (f * 45 + band * 52) % 360
            cf.ribbon_arc((cx + math.sin(phase + band) * 3.5, by), bw, 9.5, ang, ang + 235, 8.5, hex_rgba("#7dd3fc", 215), hex_rgba("#ffffff", 240), layer="fg")
        cf.poly_cel([(cx - 10, 118), (cx - 32, 22), (cx + 32, 22), (cx + 10, 118)], fill=hex_rgba("#bae6fd", 95), outline_w=0, layer="bg")

    elif vfx_name == "water_whip_proj":
        # Undulating surging Southern Water Tribe hydro dragon/wave!
        pts_top = []
        pts_bot = []
        for i in range(11):
            s = i / 10.0
            px = lerp(14.0, 112.0, s)
            wave = math.sin(s * 5.0 - phase * 2.0) * 14.0
            th = math.sin(s * math.pi) * 14.0 + 3.0
            pts_top.append((px, cy + wave - th))
            pts_bot.append((px, cy + wave + th))
        cf.poly_cel(pts_top + list(reversed(pts_bot)), fill=hex_rgba("#0284c7", 230), shadow=hex_rgba("#1e3a8a", 235), highlight=hex_rgba("#e0f2fe"), outline_w=1.2, layer="fg")
        # White foam droplets at crest!
        for k in range(5):
            ang = phase + k * 1.2
            cf.circle_cel((96 + math.cos(ang) * 12, cy + math.sin(ang) * 14), 3.6, hex_rgba("#f0f9ff"), outline_w=0.8, layer="fg")

    elif vfx_name == "ice_shards":
        # Razor-sharp crystalline cyan ice lances!
        for k, (ox, oy, ang) in enumerate([(-12, -16, -8), (6, 2, 0), (-8, 18, 8)]):
            pulse = math.sin(phase + k) * 3.0
            bx = cx + ox + pulse
            by = cy + oy
            lance = [(bx - 28, by), (bx - 8, by - 7), (bx + 30, by), (bx - 8, by + 7)]
            cf.poly_cel(lance, fill=hex_rgba("#67e8f9"), shadow=hex_rgba("#0891b2"), highlight=hex_rgba("#ffffff"), outline_w=1.2, layer="fg")

    elif vfx_name == "earth_boulder":
        # Craggy spinning tectonic boulder with glowing lime/amber mineral veins!
        rot = phase
        r_pts = []
        radii = [32, 27, 34, 29, 33, 26, 35, 28]
        for i, rad in enumerate(radii):
            a = rot + (i / len(radii)) * math.tau
            r_pts.append((cx + math.cos(a) * rad, cy + math.sin(a) * rad))
        cf.poly_cel(r_pts, fill=hex_rgba("#78553a"), shadow=hex_rgba("#452c1a"), highlight=hex_rgba("#d97706"), outline_w=1.8, layer="body")
        # Inner rock facet + dust ring
        cf.poly_cel([(p[0] * 0.55 + cx * 0.45, p[1] * 0.55 + cy * 0.45) for p in r_pts[:5]], fill=hex_rgba("#a16207"), outline_w=1.1, layer="body")
        cf.ribbon_arc((cx, cy), 38, 38, f * 45, f * 45 + 130, 5.0, hex_rgba("#a3e635", 180), None, layer="fg")

    elif vfx_name == "fire_arc":
        # Blazing golden-crimson Avatar Fire Crescent!
        cf.ribbon_arc((cx - 8, cy), 42, 48, -78, 78, 20.0, hex_rgba("#ea580c", 235), hex_rgba("#fef08a", 255), layer="fg")
        cf.ribbon_arc((cx - 18, cy), 34, 38, -60, 60, 12.0, hex_rgba("#dc2626", 210), None, layer="bg")
        for k in range(6):
            ex = 32 + ((f * 13 + k * 17) % 64)
            ey = 26 + ((k * 23 + f * 7) % 76)
            cf.circle_cel((ex, ey), 2.8, hex_rgba("#fde047"), outline_w=0, layer="fg")

    elif vfx_name == "enemy_fireball":
        # Comet-like Fire Nation fireball!
        tail = [(16, cy), (56, cy - 18 - math.sin(phase) * 4), (96, cy), (56, cy + 18 + math.cos(phase) * 4)]
        cf.poly_cel(tail, fill=hex_rgba("#dc2626", 220), shadow=hex_rgba("#991b1b", 200), outline_w=0, layer="bg")
        cf.circle_cel((78, cy), 19.0 + math.sin(phase * 2) * 2.0, hex_rgba("#f97316", 240), shadow=hex_rgba("#dc2626", 240), outline_w=1.1, layer="fg")
        cf.circle_cel((82, cy), 10.5, hex_rgba("#fef9c3", 255), outline_w=0, layer="fg")

    elif vfx_name == "zuko_twin_wave":
        # Massive X-crossed Twin Flame Slash from Prince Zuko!
        cf.ribbon_arc((cx - 6, cy), 46, 52, -75, 75, 18.0, hex_rgba("#dc2626", 240), hex_rgba("#fef08a", 255), layer="fg")
        cf.ribbon_arc((cx + 6, cy), 38, 52, -65, 65, 14.0, hex_rgba("#f97316", 235), hex_rgba("#ffffff", 250), layer="fg")

    elif vfx_name == "hit_burst":
        # Expanding anime impact starburst!
        rad = lerp(10.0, 52.0, u)
        alpha = int(lerp(255, 35, u))
        spikes = 10
        pts = []
        for i in range(spikes * 2):
            r = rad if i % 2 == 0 else rad * 0.42
            a = (i / (spikes * 2)) * math.tau + u * 0.6
            pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
        cf.d_fg.polygon(cf.pts(pts), fill=(254, 249, 195, alpha))
        cf.ribbon_arc((cx, cy), rad * 0.85, rad * 0.85, 0, 359, max(2.0, 9.0 * (1.0 - u)), (56, 189, 248, alpha), None, layer="bg")

    elif vfx_name == "spirit_heal_orb":
        # Glowing cyan-emerald Spirit Oasis orb
        r = 18.0 + math.sin(phase) * 3.5
        cf.circle_cel((cx, cy), r + 8, hex_rgba("#38bdf8", 95), outline_w=0, layer="bg")
        cf.circle_cel((cx, cy), r, hex_rgba("#67e8f9", 230), shadow=hex_rgba("#0284c7", 230), outline_w=1.2, layer="fg")
        cf.circle_cel((cx - 4, cy - 4), r * 0.45, hex_rgba("#ffffff", 250), outline_w=0, layer="fg")

    return cf.finalize()


def generate_parallax_backgrounds():
    os.makedirs(OUT_BG, exist_ok=True)
    W, H = 1280, 720

    # 1. Sky + Full Moon + Polar Aurora Australis (`bg_01_sky_aurora.png`, seamless horizontally!)
    sky = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    d = ImageDraw.Draw(sky)
    top_c = (8, 17, 42)
    mid_c = (18, 45, 88)
    bot_c = (56, 112, 164)
    for y in range(H):
        if y < H * 0.55:
            u = y / (H * 0.55)
            c = tuple(int(lerp(top_c[i], mid_c[i], u)) for i in range(3)) + (255,)
        else:
            u = (y - H * 0.55) / (H * 0.45)
            c = tuple(int(lerp(mid_c[i], bot_c[i], u)) for i in range(3)) + (255,)
        d.line([(0, y), (W, y)], fill=c)

    # Stars (seamless positions)
    rng_seed = 42
    for i in range(140):
        sx = (i * 173 + 29) % W
        sy = (i * 97 + 13) % int(H * 0.58)
        sr = 1 if i % 4 != 0 else 2
        alpha = 140 + (i * 37) % 115
        d.ellipse((sx - sr, sy - sr, sx + sr, sy + sr), fill=(235, 248, 255, alpha))

    # Glowing Polar Aurora Australis curtains!
    aurora = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    da = ImageDraw.Draw(aurora)
    for x in range(0, W, 4):
        ang = (x / W) * math.tau * 2.0
        ay = 145 + math.sin(ang) * 42 + math.cos(ang * 2.0) * 22
        ah = 115 + math.sin(ang * 3.0) * 35
        col = (52, 211, 153, 62) if (x // 4) % 3 != 0 else (129, 140, 248, 52)
        da.line([(x, int(ay - ah * 0.5)), (x + 18, int(ay + ah * 0.6))], fill=col, width=5)
    aurora = aurora.filter(ImageFilter.GaussianBlur(radius=14))
    sky = Image.alpha_composite(sky, aurora)

    # Luminous Southern Full Moon!
    moon_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dm = ImageDraw.Draw(moon_layer)
    mx, my, mr = 980, 136, 56
    dm.ellipse((mx - mr * 2.2, my - mr * 2.2, mx + mr * 2.2, my + mr * 2.2), fill=(186, 230, 253, 48))
    moon_layer = moon_layer.filter(ImageFilter.GaussianBlur(radius=22))
    dm2 = ImageDraw.Draw(moon_layer)
    dm2.ellipse((mx - mr, my - mr, mx + mr, my + mr), fill=(240, 249, 255, 255), outline=(186, 230, 253, 255), width=2)
    # Subtle anime moon craters
    dm2.ellipse((mx - 26, my - 18, mx + 2, my + 8), fill=(218, 236, 250, 210))
    dm2.ellipse((mx + 10, my + 6, mx + 32, my + 28), fill=(218, 236, 250, 195))
    sky = Image.alpha_composite(sky, moon_layer)
    sky.save(os.path.join(OUT_BG, "bg_01_sky_aurora.png"))

    # 2. Far Glaciers + Glowing Avatar Iceberg Beam (`bg_02_glaciers_far.png`, seamless X edges!)
    far = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    df = ImageDraw.Draw(far)
    # Glowing cyan Avatar Awakening Iceberg Beam on left!
    beam = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    db = ImageDraw.Draw(beam)
    db.polygon([(170, 560), (135, 0), (255, 0), (220, 560)], fill=(56, 189, 248, 85))
    db.polygon([(185, 560), (172, 0), (218, 0), (205, 560)], fill=(224, 242, 254, 145))
    beam = beam.filter(ImageFilter.GaussianBlur(radius=10))
    far = Image.alpha_composite(far, beam)
    df = ImageDraw.Draw(far)

    peaks = [
        (0, 430), (95, 330), (195, 275), (285, 385), (390, 305),
        (510, 240), (630, 365), (760, 285), (890, 345), (1020, 255),
        (1150, 350), (1280, 430),
    ]
    poly = [(0, H)] + peaks + [(W, H)]
    df.polygon(poly, fill=(38, 78, 128, 255))
    # Cel-shaded sunlit snow facets on right slopes!
    for i in range(len(peaks) - 1):
        p0, p1 = peaks[i], peaks[i + 1]
        if p1[1] > p0[1]:  # Right-facing slope catches moonlight!
            facet = [p0, p1, (p0[0] + (p1[0] - p0[0]) * 0.45, H)]
            df.polygon(facet, fill=(125, 184, 232, 255))
    df.line(peaks, fill=(24, 42, 72, 255), width=3)
    # Cracked luminous Iceberg dome at x=195!
    df.chord((125, 355, 265, 495), start=180, end=360, fill=(103, 232, 249, 235), outline=(22, 78, 99, 255), width=3)
    far.save(os.path.join(OUT_BG, "bg_02_glaciers_far.png"))

    # 3. Mid Ice Cliffs + Distant Fire Nation Ironclad Warships (`bg_03_ice_cliffs_ships.png`)
    mid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dm = ImageDraw.Draw(mid)
    # Frozen polar sea strip
    dm.rectangle((0, 485, W, H), fill=(21, 52, 92, 245))
    for rx in range(20, W, 90):
        dm.line([(rx, 505 + (rx % 35)), (rx + 55, 505 + (rx % 35))], fill=(125, 211, 252, 130), width=2)

    # Distant Fire Nation Steam Cruiser Silhouette + Smoke Plume!
    sx, sy = 920, 488
    hull = [(sx - 110, sy), (sx - 135, sy - 38), (sx - 45, sy - 32), (sx + 95, sy - 26), (sx + 108, sy)]
    dm.polygon(hull, fill=(30, 33, 43, 255), outline=(15, 18, 25, 255), width=2)
    # Pagoda bridge & smokestack
    dm.polygon([(sx - 25, sy - 30), (sx - 18, sy - 64), (sx + 22, sy - 64), (sx + 30, sy - 28)], fill=(45, 32, 36, 255), outline=(15, 18, 25, 255), width=2)
    dm.rectangle((sx + 36, sy - 74, sx + 52, sy - 28), fill=(36, 38, 46, 255), outline=(15, 18, 25, 255), width=2)
    # Glowing orange furnace slit
    dm.line([(sx - 95, sy - 18), (sx - 55, sy - 16)], fill=(249, 115, 22, 235), width=3)
    # Smoke puffs
    for k in range(6):
        px = sx + 48 + k * 24
        py = sy - 86 - k * 14
        pr = 14 + k * 5
        dm.ellipse((px - pr, py - pr, px + pr, py + pr), fill=(30, 28, 34, max(35, 165 - k * 22)))

    # Midground cel-shaded snow ridges (seamless left/right y=535)
    ridge = [
        (0, 535), (140, 445), (275, 515), (440, 425),
        (590, 505), (760, 468), (1120, 520), (1280, 535),
    ]
    dm.polygon([(0, H)] + ridge + [(W, H)], fill=(71, 132, 186, 255))
    for i in range(len(ridge) - 1):
        if ridge[i + 1][1] > ridge[i][1]:
            dm.polygon([ridge[i], ridge[i + 1], (ridge[i][0] + 60, H)], fill=(186, 230, 253, 235))
    dm.line(ridge, fill=(23, 37, 84, 255), width=3)
    mid.save(os.path.join(OUT_BG, "bg_03_ice_cliffs_ships.png"))

    # 4. Near Southern Water Tribe Village Layer (`bg_04_water_tribe_props.png`)
    near = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dn = ImageDraw.Draw(near)
    ground_base = 590
    # Draw snow igloos, bone/wood watchtower, and fluttering Water Tribe banners!
    for ig_x, ig_r in [(210, 68), (680, 58)]:
        dn.chord((ig_x - ig_r, ground_base - ig_r, ig_x + ig_r, ground_base + ig_r), start=180, end=360, fill=(224, 242, 254, 255), outline=(30, 58, 138, 255), width=3)
        # Ice block courses
        dn.arc((ig_x - ig_r * 0.85, ground_base - ig_r * 0.7, ig_x + ig_r * 0.85, ground_base + ig_r * 0.5), start=195, end=345, fill=(125, 211, 252, 220), width=2)
        # Tunnel entrance
        dn.chord((ig_x + 10, ground_base - 36, ig_x + 56, ground_base + 32), start=180, end=360, fill=(30, 58, 138, 255), outline=(15, 23, 42, 255), width=3)

    # Water Tribe Wooden/Whalebone Watchtower
    tx = 455
    dn.line([(tx - 26, ground_base), (tx - 16, ground_base - 135)], fill=(92, 64, 51, 255), width=6)
    dn.line([(tx + 26, ground_base), (tx + 16, ground_base - 135)], fill=(92, 64, 51, 255), width=6)
    dn.line([(tx - 22, ground_base - 65), (tx + 22, ground_base - 65)], fill=(120, 85, 66, 255), width=4)
    dn.polygon([(tx - 38, ground_base - 135), (tx, ground_base - 172), (tx + 38, ground_base - 135)], fill=(29, 78, 216, 255), outline=(15, 23, 42, 255), width=3)

    # Fluttering Blue Water Tribe Banners with Crest
    for bx in (110, 565, 980, 1160):
        dn.line([(bx, ground_base), (bx, ground_base - 96)], fill=(120, 83, 60, 255), width=4)
        dn.polygon([(bx, ground_base - 92), (bx + 36, ground_base - 82), (bx + 28, ground_base - 52), (bx, ground_base - 58)], fill=(37, 99, 235, 255), outline=(15, 23, 42, 255), width=2)
        dn.ellipse((bx + 8, ground_base - 82, bx + 22, ground_base - 68), outline=(224, 242, 254, 255), width=2)

    near.save(os.path.join(OUT_BG, "bg_04_water_tribe_props.png"))
    print("[OK] 4 parallax background layers (1280x720)")


def generate_tiles_and_ui():
    os.makedirs(OUT_BG, exist_ok=True)
    os.makedirs(OUT_UI, exist_ok=True)

    # 512x128 Tiles & Interactive Props Sheet (8 columns of 64x64 cells, 3x supersampled!)
    ts = Image.new("RGBA", (512, 128), (0, 0, 0, 0))
    ink = (22, 28, 45, 255)

    def make_cell():
        img = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
        return img, ImageDraw.Draw(img)

    # Cell 0: Snow Ground Tile (64x64)
    c0, d0 = make_cell()
    d0.rectangle((0, 0, 63, 63), fill=(56, 116, 172, 255))
    d0.polygon([(0, 0), (63, 0), (63, 18), (48, 24), (30, 16), (14, 23), (0, 17)], fill=(240, 249, 255, 255))
    d0.line([(0, 3), (63, 3)], fill=(255, 255, 255, 255), width=3)
    d0.line([(0, 0), (63, 0)], fill=ink, width=2)
    d0.polygon([(12, 34), (28, 30), (34, 48), (14, 52)], fill=(37, 86, 138, 255), outline=ink)
    ts.paste(c0, (0 * 64, 0))

    # Cell 1: Floating Ice Platform Tile (64x64)
    c1, d1 = make_cell()
    d1.polygon([(2, 6), (62, 6), (56, 34), (42, 48), (24, 38), (8, 44)], fill=(103, 232, 249, 245), outline=ink, width=2)
    d1.polygon([(4, 6), (60, 6), (56, 15), (6, 15)], fill=(236, 254, 255, 255), outline=ink, width=2)
    ts.paste(c1, (1 * 64, 0))

    # Cell 2: Fire Nation Ironclad Steel Deck Tile (64x64)
    c2, d2 = make_cell()
    d2.rectangle((0, 0, 63, 63), fill=(39, 39, 46, 255), outline=ink, width=2)
    d2.rectangle((0, 0, 63, 14), fill=(127, 29, 29, 255), outline=ink, width=2)
    d2.line([(0, 4), (63, 4)], fill=(245, 158, 11, 220), width=2)
    for rx in (10, 32, 54):
        d2.ellipse((rx - 2, 22, rx + 2, 26), fill=(148, 163, 184, 255))
        d2.ellipse((rx - 2, 48, rx + 2, 52), fill=(148, 163, 184, 255))
    ts.paste(c2, (2 * 64, 0))

    # Cell 3: Breakable Supply Crate (64x64)
    c3, d3 = make_cell()
    d3.rectangle((8, 12, 56, 60), fill=(146, 64, 14, 255), outline=ink, width=3)
    d3.line([(8, 12), (56, 60)], fill=(92, 40, 10, 255), width=4)
    d3.line([(56, 12), (8, 60)], fill=(92, 40, 10, 255), width=4)
    d3.rectangle((8, 12, 56, 60), outline=ink, width=3)
    d3.ellipse((24, 28, 40, 44), fill=(185, 28, 28, 235), outline=(253, 224, 71, 255), width=1)
    ts.paste(c3, (3 * 64, 0))

    # Cell 4: Spirit Shrine Checkpoint (64x64)
    c4, d4 = make_cell()
    d4.polygon([(16, 62), (23, 22), (32, 8), (41, 22), (48, 62)], fill=(148, 163, 184, 255), outline=ink, width=3)
    d4.ellipse((23, 22, 41, 40), fill=(56, 189, 248, 255), outline=(224, 242, 254, 255), width=2)
    ts.paste(c4, (4 * 64, 0))

    # Cell 5: Southern Sea Prune Stew (HP Heal Pickup, 64x64)
    c5, d5 = make_cell()
    d5.chord((14, 26, 50, 56), start=0, end=180, fill=(124, 45, 18, 255), outline=ink, width=3)
    d5.ellipse((16, 26, 48, 36), fill=(168, 85, 247, 255), outline=ink, width=2)
    d5.line([(26, 14), (24, 23)], fill=(255, 255, 255, 210), width=2)
    d5.line([(38, 12), (36, 22)], fill=(255, 255, 255, 210), width=2)
    ts.paste(c5, (5 * 64, 0))

    # Cell 6: Glacier Ice Ground Tile (64x64)
    c6, d6 = make_cell()
    d6.rectangle((0, 0, 63, 63), fill=(14, 116, 144, 255))
    d6.polygon([(0, 0), (63, 0), (63, 14), (44, 20), (18, 13), (0, 18)], fill=(207, 250, 254, 255))
    d6.line([(0, 0), (63, 0)], fill=ink, width=2)
    d6.line([(8, 28), (28, 44), (52, 34)], fill=(103, 232, 249, 190), width=2)
    ts.paste(c6, (6 * 64, 0))

    ts.save(os.path.join(OUT_BG, "tiles_and_props_sheet.png"))

    # Elemental HUD Icons Sheet (`elements_sheet.png`, 5 x 64x64 = 320x64)
    el_cols = [
        ("#0ea5e9", "#e0f2fe", "air"),
        ("#1d4ed8", "#93c5fd", "water"),
        ("#4d7c0f", "#fde047", "earth"),
        ("#dc2626", "#fef08a", "fire"),
        ("#0891b2", "#ffffff", "avatar"),
    ]
    el_row = []
    for base_h, hi_h, kind in el_cols:
        cf = CelFrame(64, 64, ss=3)
        cf.circle_cel((32, 32), 26, hex_rgba(base_h), outline_w=1.8, layer="body")
        if kind == "air":
            cf.ribbon_arc((32, 32), 15, 15, 0, 285, 5.5, hex_rgba(hi_h), None, layer="fg")
            cf.circle_cel((32, 32), 5.0, hex_rgba(hi_h), outline_w=0, layer="fg")
        elif kind == "water":
            cf.ribbon_arc((32, 28), 16, 11, 160, 380, 6.0, hex_rgba(hi_h), None, layer="fg")
            cf.ribbon_arc((32, 40), 14, 9, -20, 200, 5.5, hex_rgba("#bae6fd"), None, layer="fg")
        elif kind == "earth":
            cf.poly_cel([(20, 44), (26, 20), (38, 20), (44, 44)], fill=hex_rgba("#d97706"), highlight=hex_rgba(hi_h), outline_w=1.4, layer="fg")
        elif kind == "fire":
            cf.poly_cel([(32, 48), (18, 34), (26, 18), (32, 11), (40, 20), (46, 34)], fill=hex_rgba("#f97316"), highlight=hex_rgba(hi_h), outline_w=1.2, layer="fg")
            cf.poly_cel([(32, 45), (25, 34), (32, 20), (39, 34)], fill=hex_rgba(hi_h), outline_w=0, layer="fg")
        else:
            cf.poly_cel([(32, 12), (46, 32), (32, 52), (18, 32)], fill=hex_rgba("#67e8f9"), highlight=hex_rgba("#ffffff"), outline_w=1.2, layer="fg")
        el_row.append(cf.finalize())
    pack_spritesheet([el_row], 64, 64).save(os.path.join(OUT_UI, "elements_sheet.png"))
    print("[OK] tiles_and_props_sheet.png + elements_sheet.png")


def copy_keyart_if_available():
    os.makedirs(OUT_UI, exist_ok=True)
    artifact_dir = r"C:\Users\Dell\.gemini\antigravity\brain\9ac87507-9c30-4e29-b02f-287719e281aa"
    if os.path.isdir(artifact_dir):
        for fn in os.listdir(artifact_dir):
            if fn.startswith("title_keyart") and fn.endswith((".jpg", ".png")):
                src = os.path.join(artifact_dir, fn)
                img = Image.open(src).convert("RGBA")
                img = img.resize((1280, 720), Image.Resampling.LANCZOS)
                img.save(os.path.join(OUT_UI, "title_keyart.png"))
                print(f"[OK] Copied AI key art -> assets/ui/title_keyart.png")
                break


def build_all_vfx_and_bg():
    os.makedirs(OUT_VFX, exist_ok=True)
    vfx_list = [
        "air_slash",
        "air_tornado",
        "water_whip_proj",
        "ice_shards",
        "earth_boulder",
        "fire_arc",
        "enemy_fireball",
        "zuko_twin_wave",
        "hit_burst",
        "spirit_heal_orb",
    ]
    rows = [[render_vfx_frame(v, f, 8) for f in range(8)] for v in vfx_list]
    pack_spritesheet(rows, 128, 128).save(os.path.join(OUT_VFX, "bending_vfx_sheet.png"))
    print("[OK] bending_vfx_sheet.png (1024x1280, 80 frames)")

    generate_parallax_backgrounds()
    generate_tiles_and_ui()
    copy_keyart_if_available()


if __name__ == "__main__":
    build_all_vfx_and_bg()
