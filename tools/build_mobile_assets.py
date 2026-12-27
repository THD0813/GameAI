"""
Builds optimized WebP mobile assets from assets/atlas.json into assets/webp/,
resizes oversized UI frames to exact 2x display dimensions, generates PWA icons,
and outputs a tiny ~45 KB assets/atlas_manifest.js for instant Stage-Scoped Lazy Loading.
"""

import json
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ATLAS_IN = os.path.join(ROOT, "assets", "atlas.json")
WEBP_ROOT = os.path.join(ROOT, "assets", "webp")

# Target max sizes for oversized UI frames so GPU never downscales 2000px images 60x/sec
UI_RESIZE_MAP = {
    "assets/ui/hud_frame.png": (860, 172),
    "assets/ui/boss_bar_frame.png": (920, 192),
    "assets/ui/dialogue_scroll.png": (960, 342),
    "assets/ui/signpost_card.png": (460, 470),
    "assets/ui/stage_card.png": (480, 300),
    "assets/ui/button_plaque.png": (420, 151),
    "assets/ui/skill_slot.png": (160, 168),
    "assets/ui/hp_fill.png": (480, 66),
    "assets/ui/chi_fill.png": (480, 68),
    "assets/ui/boss_fill.png": (560, 78),
}


def to_webp_rel(rel_path: str) -> str:
    # assets/backgrounds/foo.png -> assets/webp/backgrounds/foo.webp
    sub = rel_path[len("assets/"):] if rel_path.startswith("assets/") else rel_path
    base, _ = os.path.splitext(sub)
    return f"assets/webp/{base}.webp"


def convert_one(rel_path: str) -> tuple[str, int, int]:
    src = os.path.join(ROOT, rel_path.replace("/", os.sep))
    dst_rel = to_webp_rel(rel_path)
    dst = os.path.join(ROOT, dst_rel.replace("/", os.sep))
    os.makedirs(os.path.dirname(dst), exist_ok=True)

    if not os.path.isfile(src):
        print(f"[WARN] Missing source: {rel_path}")
        return dst_rel, 0, 0

    img = Image.open(src)
    orig_size = os.path.getsize(src)

    if rel_path in UI_RESIZE_MAP:
        tw, th = UI_RESIZE_MAP[rel_path]
        img = img.convert("RGBA").resize((tw, th), Image.Resampling.LANCZOS)
        img.save(dst, format="WEBP", quality=88, method=5)
    elif (rel_path.startswith("assets/backgrounds/bg_") and not rel_path.startswith("assets/backgrounds/bg_layer_")) or rel_path in ("assets/ui/title_keyart.png", "assets/ui/world_map_4nations.png"):
        # Backgrounds & keyart: crisp opaque RGB WebP
        img.convert("RGB").save(dst, format="WEBP", quality=82, method=5)
    elif rel_path.startswith("assets/portraits/"):
        # Portraits: crisp 256x256 RGB WebP (plenty sharp for 80-120px UI portraits at 2x Retina)
        p_img = img.convert("RGB")
        if p_img.width > 256:
            p_img = p_img.resize((256, 256), Image.Resampling.LANCZOS)
        p_img.save(dst, format="WEBP", quality=84, method=5)
    else:
        # Spritesheets, VFX, transparent props/platforms/UI icons: keep exact pixel dimensions & crisp alpha
        img.convert("RGBA").save(dst, format="WEBP", quality=88, alpha_quality=92, method=5)

    new_size = os.path.getsize(dst)
    return dst_rel, orig_size, new_size


def main():
    with open(ATLAS_IN, "r", encoding="utf-8") as f:
        atlas = json.load(f)

    total_orig = 0
    total_new = 0
    count = 0

    def map_path(p: str) -> str:
        nonlocal total_orig, total_new, count
        w_rel, osz, nsz = convert_one(p)
        total_orig += osz
        total_new += nsz
        count += 1
        return w_rel

    mobile_atlas = {
        "gameTitle": atlas.get("gameTitle", "Avatar: Tiết Khí Sư Cuối Cùng"),
        "sprites": {},
        "vfx": dict(atlas["vfx"]),
        "vfx_extra": dict(atlas["vfx_extra"]) if atlas.get("vfx_extra") else None,
        "backgrounds": {},
        "ui": {},
        "portraits": {},
    }

    for k, sp in atlas["sprites"].items():
        sp_copy = dict(sp)
        sp_copy["path"] = map_path(sp["path"])
        mobile_atlas["sprites"][k] = sp_copy

    mobile_atlas["vfx"]["path"] = map_path(atlas["vfx"]["path"])
    if mobile_atlas["vfx_extra"]:
        mobile_atlas["vfx_extra"]["path"] = map_path(atlas["vfx_extra"]["path"])

    for k, p in atlas["backgrounds"].items():
        mobile_atlas["backgrounds"][k] = map_path(p)

    for k, p in atlas["ui"].items():
        mobile_atlas["ui"][k] = map_path(p)

    for k, p in atlas["portraits"].items():
        mobile_atlas["portraits"][k] = map_path(p)

    # Generate PWA app icons (192x192 and 512x512) from aang_avatar_portrait.png
    icon_src = os.path.join(ROOT, "assets", "portraits", "aang_avatar_portrait.png")
    if os.path.isfile(icon_src):
        icon_img = Image.open(icon_src).convert("RGB")
        for sz in (192, 512):
            icon_out = os.path.join(ROOT, "assets", "ui", f"app_icon_{sz}.png")
            icon_img.resize((sz, sz), Image.Resampling.LANCZOS).save(icon_out, format="PNG", optimize=True)
        print("[OK] Generated PWA icons app_icon_192.png & app_icon_512.png")

    manifest_js = os.path.join(ROOT, "assets", "atlas_manifest.js")
    with open(manifest_js, "w", encoding="utf-8") as f:
        f.write("// Lightweight Mobile WebP Atlas Manifest (Zero 48MB Blocking Bundle!)\n")
        f.write("window.AVATAR_ATLAS = ")
        json.dump(mobile_atlas, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    print(
        f"[OK] Converted {count} assets to WebP: "
        f"{total_orig / (1024*1024):.2f} MB -> {total_new / (1024*1024):.2f} MB "
        f"({100 * (1 - total_new / max(1, total_orig)):.1f}% smaller)"
    )
    print(f"[OK] Wrote {manifest_js} ({os.path.getsize(manifest_js) / 1024:.1f} KB)")


if __name__ == "__main__":
    main()

