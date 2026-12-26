"""
Slices AI anime portraits, creates Avatar-State glowing portrait variant, copies panoramic vista,
and compiles `assets/atlas.json` + `assets/embedded_assets.js` for instant zero-CORS loading.
"""

import base64
import io
import json
import os
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTIFACT_DIR = r"C:\Users\Dell\.gemini\antigravity\brain\9ac87507-9c30-4e29-b02f-287719e281aa"


def integrate_ai_art():
    portraits_dir = os.path.join(ROOT, "assets", "portraits")
    bg_dir = os.path.join(ROOT, "assets", "backgrounds")
    os.makedirs(portraits_dir, exist_ok=True)
    os.makedirs(bg_dir, exist_ok=True)

    # 1. Slice 2x2 portraits sheet
    for fn in os.listdir(ARTIFACT_DIR):
        if fn.startswith("portraits_sheet") and fn.endswith((".jpg", ".png")):
            img = Image.open(os.path.join(ARTIFACT_DIR, fn)).convert("RGBA")
            w, h = img.size
            hw, hh = w // 2, h // 2
            pad = 8  # trim center divider line
            quads = {
                "aang": (pad, pad, hw - pad, hh - pad),
                "katara": (hw + pad, pad, w - pad, hh - pad),
                "sokka": (pad, hh + pad, hw - pad, h - pad),
                "zuko": (hw + pad, hh + pad, w - pad, h - pad),
            }
            for name, box in quads.items():
                crop = img.crop(box).resize((256, 256), Image.Resampling.LANCZOS)
                crop.save(os.path.join(portraits_dir, f"{name}_portrait.png"))

            # Create glowing Avatar-State variant from Aang portrait!
            aang_av = img.crop(quads["aang"]).resize((256, 256), Image.Resampling.LANCZOS)
            aang_av = ImageEnhance.Color(aang_av).enhance(1.2)
            glow = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
            dg = ImageDraw.Draw(glow)
            # Glowing forehead arrow & eyes bloom + cyan border aura
            dg.polygon([(115, 22), (141, 22), (141, 62), (160, 62), (128, 92), (96, 62), (115, 62)], fill=(186, 230, 253, 215))
            dg.ellipse((86, 102, 114, 124), fill=(224, 242, 254, 235))
            dg.ellipse((142, 102, 170, 124), fill=(224, 242, 254, 235))
            dg.rectangle((4, 4, 251, 251), outline=(56, 189, 248, 220), width=6)
            glow_blur = glow.filter(ImageFilter.GaussianBlur(radius=9))
            aang_av = Image.alpha_composite(aang_av, glow_blur)
            aang_av = Image.alpha_composite(aang_av, glow)
            aang_av.save(os.path.join(portraits_dir, "aang_avatar_portrait.png"))
            print("[OK] Sliced high-res anime portraits + aang_avatar_portrait.png")
            break

    # 2. Copy panoramic Southern Water Tribe polar twilight vista
    for fn in os.listdir(ARTIFACT_DIR):
        if fn.startswith("polar_twilight_bg") and fn.endswith((".jpg", ".png")):
            img = Image.open(os.path.join(ARTIFACT_DIR, fn)).convert("RGBA")
            img = img.resize((1280, 720), Image.Resampling.LANCZOS)
            img.save(os.path.join(bg_dir, "bg_00_anime_vista.png"))
            print("[OK] Saved assets/backgrounds/bg_00_anime_vista.png")
            break


def build_manifest_and_bundle():
    atlas = {
        "gameTitle": "AVATAR: TIẾT KHÍ SƯ CUỐI CÙNG — Cơn Bão Nam Thủy Tộc",
        "sprites": {
            "aang": {
                "path": "assets/sprites/aang_sheet.png",
                "frameW": 144,
                "frameH": 144,
                "anchorY": 126,
                "animations": {
                    "idle": {"row": 0, "frames": 8, "fps": 9, "loop": True},
                    "run": {"row": 1, "frames": 8, "fps": 14, "loop": True},
                    "jump_glider": {"row": 2, "frames": 8, "fps": 12, "loop": False},
                    "combo_air": {"row": 3, "frames": 8, "fps": 18, "loop": False},
                    "cast_water": {"row": 4, "frames": 8, "fps": 15, "loop": False},
                    "cast_earth": {"row": 5, "frames": 8, "fps": 14, "loop": False},
                    "cast_fire_tornado": {"row": 6, "frames": 8, "fps": 16, "loop": False},
                    "air_scooter": {"row": 7, "frames": 8, "fps": 16, "loop": True},
                    "avatar_state": {"row": 8, "frames": 8, "fps": 14, "loop": True},
                    "hurt_victory": {"row": 9, "frames": 8, "fps": 10, "loop": False},
                },
            },
            "katara": {
                "path": "assets/sprites/katara_assist_sheet.png",
                "frameW": 144,
                "frameH": 144,
                "anchorY": 126,
                "animations": {
                    "water_lance": {"row": 0, "frames": 8, "fps": 14, "loop": False},
                    "heal_wave": {"row": 1, "frames": 8, "fps": 12, "loop": True},
                },
            },
            "fire_grunt": {
                "path": "assets/sprites/fire_grunt_sheet.png",
                "frameW": 144,
                "frameH": 144,
                "anchorY": 126,
                "animations": {
                    "idle": {"row": 0, "frames": 6, "fps": 8, "loop": True},
                    "run": {"row": 1, "frames": 6, "fps": 12, "loop": True},
                    "attack_spear": {"row": 2, "frames": 6, "fps": 12, "loop": False},
                    "hurt": {"row": 3, "frames": 6, "fps": 12, "loop": False},
                    "defeat": {"row": 4, "frames": 6, "fps": 10, "loop": False},
                },
            },
            "firebender": {
                "path": "assets/sprites/firebender_sheet.png",
                "frameW": 144,
                "frameH": 144,
                "anchorY": 126,
                "animations": {
                    "idle": {"row": 0, "frames": 6, "fps": 8, "loop": True},
                    "move": {"row": 1, "frames": 6, "fps": 11, "loop": True},
                    "cast_fireball": {"row": 2, "frames": 6, "fps": 12, "loop": False},
                    "flame_kick": {"row": 3, "frames": 6, "fps": 14, "loop": False},
                    "hurt_defeat": {"row": 4, "frames": 6, "fps": 10, "loop": False},
                },
            },
            "shield_captain": {
                "path": "assets/sprites/shield_captain_sheet.png",
                "frameW": 144,
                "frameH": 144,
                "anchorY": 126,
                "animations": {
                    "guard_walk": {"row": 0, "frames": 6, "fps": 8, "loop": True},
                    "shield_bash": {"row": 1, "frames": 6, "fps": 11, "loop": False},
                    "heavy_slash": {"row": 2, "frames": 6, "fps": 11, "loop": False},
                    "guard_break": {"row": 3, "frames": 6, "fps": 10, "loop": False},
                    "defeat": {"row": 4, "frames": 6, "fps": 9, "loop": False},
                },
            },
            "zuko_boss": {
                "path": "assets/sprites/zuko_boss_sheet.png",
                "frameW": 160,
                "frameH": 160,
                "anchorY": 140,
                "animations": {
                    "idle": {"row": 0, "frames": 8, "fps": 10, "loop": True},
                    "rush": {"row": 1, "frames": 8, "fps": 15, "loop": True},
                    "fire_daggers": {"row": 2, "frames": 8, "fps": 16, "loop": False},
                    "blaze_kick": {"row": 3, "frames": 8, "fps": 15, "loop": False},
                    "dragon_volley": {"row": 4, "frames": 8, "fps": 13, "loop": False},
                    "enrage": {"row": 5, "frames": 8, "fps": 14, "loop": True},
                    "hurt": {"row": 6, "frames": 8, "fps": 12, "loop": False},
                    "defeat": {"row": 7, "frames": 8, "fps": 9, "loop": False},
                },
            },
        },
        "vfx": {
            "path": "assets/vfx/bending_vfx_sheet.png",
            "frameW": 128,
            "frameH": 128,
            "rows": {
                "air_slash": 0,
                "air_tornado": 1,
                "water_whip_proj": 2,
                "ice_shards": 3,
                "earth_boulder": 4,
                "fire_arc": 5,
                "enemy_fireball": 6,
                "zuko_twin_wave": 7,
                "hit_burst": 8,
                "spirit_heal_orb": 9,
            },
        },
        "backgrounds": {
            "vista": "assets/backgrounds/bg_00_anime_vista.png",
            "sky": "assets/backgrounds/bg_01_sky_aurora.png",
            "glaciers": "assets/backgrounds/bg_02_glaciers_far.png",
            "cliffs_ships": "assets/backgrounds/bg_03_ice_cliffs_ships.png",
            "village_props": "assets/backgrounds/bg_04_water_tribe_props.png",
            "tiles": "assets/backgrounds/tiles_and_props_sheet.png",
        },
        "ui": {
            "title_keyart": "assets/ui/title_keyart.png",
            "elements": "assets/ui/elements_sheet.png",
        },
        "portraits": {
            "aang": "assets/portraits/aang_portrait.png",
            "aang_avatar": "assets/portraits/aang_avatar_portrait.png",
            "katara": "assets/portraits/katara_portrait.png",
            "sokka": "assets/portraits/sokka_portrait.png",
            "zuko": "assets/portraits/zuko_portrait.png",
            "iroh": "assets/portraits/iroh_portrait.png",
        },
    }

    atlas_path = os.path.join(ROOT, "assets", "atlas.json")
    with open(atlas_path, "w", encoding="utf-8") as f:
        json.dump(atlas, f, ensure_ascii=False, indent=2)

    # Encode all referenced images as optimized data URIs so file:// works instantaneously!
    data_uris = {}
    all_paths = []
    for sp in atlas["sprites"].values():
        all_paths.append(sp["path"])
    all_paths.append(atlas["vfx"]["path"])
    all_paths.extend(atlas["backgrounds"].values())
    all_paths.extend(atlas["ui"].values())
    all_paths.extend(atlas["portraits"].values())

    for rel_path in all_paths:
        abs_p = os.path.join(ROOT, rel_path.replace("/", os.sep))
        if not os.path.isfile(abs_p):
            print(f"[WARN] Missing asset: {rel_path}")
            continue
        # Opaque full-frame images (title_keyart, vista, sky, portraits) compress tightly as high-quality WebP/JPEG,
        # while alpha-channel sprite sheets & parallax layers stay lossless PNG!
        img = Image.open(abs_p)
        buf = io.BytesIO()
        if rel_path in ("assets/ui/title_keyart.png", "assets/backgrounds/bg_00_anime_vista.png", "assets/backgrounds/bg_01_sky_aurora.png") or rel_path.startswith("assets/portraits/"):
            img.convert("RGB").save(buf, format="JPEG", quality=90, optimize=True)
            mime = "image/jpeg"
        else:
            img.save(buf, format="PNG", optimize=True)
            mime = "image/png"
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        data_uris[rel_path] = f"data:{mime};base64,{b64}"

    js_out = os.path.join(ROOT, "assets", "embedded_assets.js")
    with open(js_out, "w", encoding="utf-8") as f:
        f.write("// Auto-generated Avatar: The Last Airbender 2D Anime Asset Atlas & Data-URI Bundle\n")
        f.write("window.AVATAR_ATLAS = ")
        json.dump(atlas, f, ensure_ascii=False, indent=2)
        f.write(";\nwindow.AVATAR_DATA_URIS = ")
        json.dump(data_uris, f, ensure_ascii=False)
        f.write(";\n")
    size_mb = os.path.getsize(js_out) / (1024 * 1024)
    print(f"[OK] Wrote assets/atlas.json and assets/embedded_assets.js ({size_mb:.2f} MB, {len(data_uris)} assets)")


if __name__ == "__main__":
    integrate_ai_art()
    build_manifest_and_bundle()
