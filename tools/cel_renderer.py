"""
Cel-Shaded 2D Anime Procedural Renderer for Avatar: The Last Airbender Side-Scroller.
Renders 4x supersampled vector/skeletal poses with cel shading, specular highlights,
cloth bezier curves, and crisp dark-ink silhouette outlines into transparent PNG sprite sheets.
"""

import math
import os
from typing import List, Tuple, Optional
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RGBA = Tuple[int, int, int, int]
Pt = Tuple[float, float]


def hex_rgba(h: str, alpha: int = 255) -> RGBA:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), alpha)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def darken(c: RGBA, factor: float = 0.72) -> RGBA:
    return (
        max(0, int(c[0] * factor)),
        max(0, int(c[1] * factor)),
        max(0, int(c[2] * factor)),
        c[3],
    )


def lighten(c: RGBA, factor: float = 1.25) -> RGBA:
    return (
        min(255, int(c[0] * factor)),
        min(255, int(c[1] * factor)),
        min(255, int(c[2] * factor)),
        c[3],
    )


def bezier_quad(p0: Pt, p1: Pt, p2: Pt, steps: int = 12) -> List[Pt]:
    pts = []
    for i in range(steps + 1):
        t = i / steps
        u = 1.0 - t
        x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0]
        y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
        pts.append((x, y))
    return pts


def apply_anime_ink_outline(
    img: Image.Image,
    ink_color: RGBA = (26, 18, 16, 255),
    radius: int = 4,
    outer_glow: Optional[Tuple[RGBA, int]] = None,
) -> Image.Image:
    """Applies a clean cel-anime outer ink silhouette around opaque pixels (before downsampling)."""
    arr = np.array(img, dtype=np.uint8)
    alpha = arr[:, :, 3]
    # Fast alpha dilation via PIL MaxFilter
    alpha_img = Image.fromarray(alpha, mode="L")
    dilated = alpha_img.filter(ImageFilter.MaxFilter(size=radius * 2 + 1))
    dil_arr = np.array(dilated, dtype=np.uint8)

    base = Image.new("RGBA", img.size, (0, 0, 0, 0))
    if outer_glow is not None:
        glow_col, glow_rad = outer_glow
        glow_mask = alpha_img.filter(ImageFilter.MaxFilter(size=glow_rad * 2 + 1))
        glow_mask = glow_mask.filter(ImageFilter.GaussianBlur(radius=glow_rad * 0.7))
        g_arr = np.zeros_like(arr)
        g_arr[:, :, 0] = glow_col[0]
        g_arr[:, :, 1] = glow_col[1]
        g_arr[:, :, 2] = glow_col[2]
        g_arr[:, :, 3] = (np.array(glow_mask, dtype=np.float32) * (glow_col[3] / 255.0)).astype(np.uint8)
        base = Image.alpha_composite(base, Image.fromarray(g_arr, mode="RGBA"))

    ink_layer = np.zeros_like(arr)
    ink_layer[:, :, 0] = ink_color[0]
    ink_layer[:, :, 1] = ink_color[1]
    ink_layer[:, :, 2] = ink_color[2]
    ink_layer[:, :, 3] = np.where(dil_arr > 28, ink_color[3], 0).astype(np.uint8)

    base = Image.alpha_composite(base, Image.fromarray(ink_layer, mode="RGBA"))
    base = Image.alpha_composite(base, img)
    return base


class CelFrame:
    """4x supersampled cel-anime frame canvas."""

    def __init__(self, width: int = 144, height: int = 144, ss: int = 4):
        self.w = width
        self.h = height
        self.ss = ss
        self.cw = width * ss
        self.ch = height * ss
        self.bg_fx = Image.new("RGBA", (self.cw, self.ch), (0, 0, 0, 0))
        self.body = Image.new("RGBA", (self.cw, self.ch), (0, 0, 0, 0))
        self.fg_fx = Image.new("RGBA", (self.cw, self.ch), (0, 0, 0, 0))
        self.d_bg = ImageDraw.Draw(self.bg_fx)
        self.d = ImageDraw.Draw(self.body)
        self.d_fg = ImageDraw.Draw(self.fg_fx)
        self.ink = (30, 20, 18, 255)

    def s(self, v: float) -> float:
        return v * self.ss

    def pt(self, p: Pt) -> Tuple[int, int]:
        return (int(round(p[0] * self.ss)), int(round(p[1] * self.ss)))

    def pts(self, plist: List[Pt]) -> List[Tuple[int, int]]:
        return [self.pt(p) for p in plist]

    def poly_cel(
        self,
        plist: List[Pt],
        fill: RGBA,
        shadow: Optional[RGBA] = None,
        highlight: Optional[RGBA] = None,
        outline_w: float = 1.4,
        layer: str = "body",
    ):
        draw = self.d if layer == "body" else (self.d_fg if layer == "fg" else self.d_bg)
        spts = self.pts(plist)
        if len(spts) < 3:
            return
        draw.polygon(spts, fill=fill)
        # Cel shadow along left/bottom edge
        if shadow is None:
            shadow = darken(fill, 0.76)
        if len(spts) >= 4:
            cx = sum(p[0] for p in spts) / len(spts)
            cy = sum(p[1] for p in spts) / len(spts)
            sh_pts = []
            for i, (px, py) in enumerate(spts):
                if px < cx + self.ss * 2 or py > cy:
                    sh_pts.append((px, py))
                else:
                    sh_pts.append((int(lerp(px, cx, 0.55)), int(lerp(py, cy, 0.55))))
            if len(sh_pts) >= 3:
                draw.polygon(sh_pts, fill=shadow)
        if highlight is not None and len(spts) >= 3:
            # Rim light along top-right edge
            draw.line([spts[0], spts[1]], fill=highlight, width=max(1, int(self.ss * 1.1)))
        if outline_w > 0:
            draw.line(spts + [spts[0]], fill=self.ink, width=max(1, int(self.ss * outline_w)), joint="curve")

    def limb_tapered(
        self,
        p0: Pt,
        p1: Pt,
        w0: float,
        w1: float,
        fill: RGBA,
        shadow: Optional[RGBA] = None,
        outline_w: float = 1.35,
    ) -> Pt:
        dx = p1[0] - p0[0]
        dy = p1[1] - p0[1]
        dist = math.hypot(dx, dy)
        if dist < 1e-3:
            return p1
        nx = -dy / dist
        ny = dx / dist
        q0 = (p0[0] + nx * w0, p0[1] + ny * w0)
        q1 = (p1[0] + nx * w1, p1[1] + ny * w1)
        q2 = (p1[0] - nx * w1, p1[1] - ny * w1)
        q3 = (p0[0] - nx * w0, p0[1] - ny * w0)
        self.poly_cel([q0, q1, q2, q3], fill=fill, shadow=shadow, outline_w=outline_w)
        # Round joint cap
        r = int(w1 * self.ss)
        cx, cy = self.pt(p1)
        if r > 1:
            self.d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=fill, outline=self.ink, width=max(1, int(self.ss * 1.1)))
        return p1

    def circle_cel(
        self,
        center: Pt,
        r: float,
        fill: RGBA,
        shadow: Optional[RGBA] = None,
        outline_w: float = 1.4,
        layer: str = "body",
    ):
        draw = self.d if layer == "body" else (self.d_fg if layer == "fg" else self.d_bg)
        cx, cy = self.pt(center)
        sr = int(round(r * self.ss))
        if shadow is None:
            shadow = darken(fill, 0.76)
        draw.ellipse((cx - sr, cy - sr, cx + sr, cy + sr), fill=shadow)
        off = max(1, int(sr * 0.22))
        draw.ellipse((cx - sr + off, cy - sr, cx + sr, cy + sr - off), fill=fill)
        if outline_w > 0:
            draw.ellipse(
                (cx - sr, cy - sr, cx + sr, cy + sr),
                outline=self.ink,
                width=max(1, int(self.ss * outline_w)),
            )

    def anime_head(
        self,
        center: Pt,
        r: float,
        skin: RGBA,
        facing: int = 1,
        tilt: float = 0.0,
        eye_color: RGBA = (72, 62, 56, 255),
        expr: str = "determined",
        arrow_tattoo: Optional[RGBA] = None,
        scar_left: bool = False,
        glow_eyes: Optional[RGBA] = None,
    ):
        """Draws a sculpted 3/4 profile anime head with chin contour, ear, brows, eyes & mouth."""
        cx, cy = center
        # Sculpted anime head polygon (cranium + cheek + pointed chin + jaw + ear side)
        pts = []
        angles = 18
        for i in range(angles):
            a = (i / angles) * math.tau
            rx = r * 0.96
            ry = r * 1.04
            px = math.cos(a) * rx
            py = math.sin(a) * ry
            # Taper toward chin facing right
            if py > r * 0.25:
                chin_pull = (py - r * 0.25) / (r * 0.8)
                px = px * (1.0 - 0.26 * chin_pull) + facing * r * 0.16 * chin_pull
                py += r * 0.08 * chin_pull
            # Rotate by tilt
            rxp = px * math.cos(tilt) - py * math.sin(tilt)
            ryp = px * math.sin(tilt) + py * math.cos(tilt)
            pts.append((cx + rxp, cy + ryp))

        # Back ear
        ear_pt = (cx - facing * r * 0.78, cy + r * 0.12)
        self.circle_cel(ear_pt, r * 0.26, darken(skin, 0.88), outline_w=1.1)
        self.poly_cel(pts, fill=skin, shadow=darken(skin, 0.84), outline_w=1.45)

        # Optional Zuko burn scar (reddish crimson patch around far/left eye)
        if scar_left:
            sx = cx + facing * r * 0.42
            sy = cy - r * 0.04
            scar_pts = [
                (sx - r * 0.28, sy - r * 0.34),
                (sx + r * 0.34, sy - r * 0.24),
                (sx + r * 0.38, sy + r * 0.22),
                (sx - r * 0.16, sy + r * 0.28),
            ]
            self.d.polygon(self.pts(scar_pts), fill=(168, 46, 44, 225))

        # Optional Airbender Arrow Tattoo across crown down to forehead!
        if arrow_tattoo is not None:
            tip_x = cx + facing * r * 0.36
            tip_y = cy - r * 0.10
            top_x = cx - facing * r * 0.12
            top_y = cy - r * 1.01
            # Shaft
            shaft = [
                (top_x - r * 0.20, top_y + r * 0.04),
                (top_x + r * 0.22, top_y + r * 0.02),
                (tip_x + r * 0.12, tip_y - r * 0.26),
                (tip_x - r * 0.18, tip_y - r * 0.24),
            ]
            head_tri = [
                (tip_x - r * 0.34, tip_y - r * 0.28),
                (tip_x + r * 0.28, tip_y - r * 0.28),
                (tip_x + facing * r * 0.04, tip_y + r * 0.04),
            ]
            self.d.polygon(self.pts(shaft), fill=arrow_tattoo)
            self.d.polygon(self.pts(head_tri), fill=arrow_tattoo)

        # Anime eyes (near eye & slightly foreshortened far eye in 3/4 view)
        eye_offsets = [(facing * r * 0.10, 1.0), (facing * r * 0.56, 0.72)]
        for ex_off, scale_x in eye_offsets:
            ex = cx + ex_off
            ey = cy + r * 0.05
            ew = r * 0.23 * scale_x
            eh = r * 0.20 if expr != "hurt" else r * 0.07
            if expr == "hurt":
                # Tightly shut "> <" anime wince
                self.d.line(
                    self.pts([(ex - ew, ey - r * 0.08), (ex + ew * 0.6, ey), (ex - ew, ey + r * 0.08)]),
                    fill=self.ink,
                    width=max(2, int(self.ss * 1.3)),
                )
            else:
                if glow_eyes is not None:
                    gx, gy = self.pt((ex, ey))
                    grx, gry = int(ew * 1.45 * self.ss), int(eh * 1.35 * self.ss)
                    self.d_fg.ellipse((gx - grx, gy - gry, gx + grx, gy + gry), fill=(glow_eyes[0], glow_eyes[1], glow_eyes[2], 140))
                    self.d.ellipse((gx - int(ew * self.ss), gy - int(eh * self.ss), gx + int(ew * self.ss), gy + int(eh * self.ss)), fill=(245, 254, 255, 255))
                else:
                    # Sclera
                    bx0, by0 = self.pt((ex - ew, ey - eh))
                    bx1, by1 = self.pt((ex + ew, ey + eh))
                    self.d.ellipse((bx0, by0, bx1, by1), fill=(250, 250, 252, 255))
                    # Iris
                    ix0, iy0 = self.pt((ex - ew * 0.55 + facing * ew * 0.2, ey - eh * 0.85))
                    ix1, iy1 = self.pt((ex + ew * 0.75 + facing * ew * 0.15, ey + eh * 0.9))
                    self.d.ellipse((ix0, iy0, ix1, iy1), fill=eye_color)
                    # Dark pupil + white catchlight!
                    px0, py0 = self.pt((ex - ew * 0.22 + facing * ew * 0.2, ey - eh * 0.4))
                    px1, py1 = self.pt((ex + ew * 0.42 + facing * ew * 0.2, ey + eh * 0.45))
                    self.d.ellipse((px0, py0, px1, py1), fill=(20, 18, 22, 255))
                    hx0, hy0 = self.pt((ex - ew * 0.35, ey - eh * 0.7))
                    hx1, hy1 = self.pt((ex + ew * 0.08, ey - eh * 0.18))
                    self.d.ellipse((hx0, hy0, hx1, hy1), fill=(255, 255, 255, 255))
                # Thick anime upper lash + angled eyebrow
                self.d.line(
                    self.pts([(ex - ew * 1.15, ey - eh * 0.72), (ex + ew * 1.1, ey - eh * 0.92)]),
                    fill=self.ink,
                    width=max(2, int(self.ss * 1.5)),
                )
                brow_slant = r * 0.10 if expr in ("determined", "shout", "angry") else -r * 0.04
                self.d.line(
                    self.pts([(ex - ew * 1.1, ey - eh * 1.55 - brow_slant), (ex + ew * 1.0, ey - eh * 1.3 + brow_slant)]),
                    fill=(48, 32, 26, 255),
                    width=max(2, int(self.ss * 1.25)),
                )

        # Nose tick & Mouth
        nx = cx + facing * r * 0.52
        ny = cy + r * 0.24
        self.d.line(self.pts([(nx, ny - r * 0.08), (nx + facing * r * 0.10, ny + r * 0.05), (nx - facing * r * 0.02, ny + r * 0.09)]), fill=(95, 62, 52, 220), width=max(1, int(self.ss * 1.0)))

        mx = cx + facing * r * 0.30
        my = cy + r * 0.54
        if expr == "shout":
            mpts = [(mx - r * 0.16, my - r * 0.08), (mx + r * 0.18, my - r * 0.07), (mx + r * 0.14, my + r * 0.15), (mx - r * 0.12, my + r * 0.14)]
            self.d.polygon(self.pts(mpts), fill=(138, 38, 46, 255), outline=self.ink)
            self.d.line(self.pts([(mx - r * 0.13, my - r * 0.05), (mx + r * 0.15, my - r * 0.04)]), fill=(250, 250, 250, 255), width=max(1, int(self.ss * 0.9)))
        elif expr == "smile":
            self.d.arc(
                (*self.pt((mx - r * 0.22, my - r * 0.14)), *self.pt((mx + r * 0.20, my + r * 0.14))),
                start=15,
                end=165,
                fill=self.ink,
                width=max(2, int(self.ss * 1.2)),
            )
        else:
            self.d.line(self.pts([(mx - r * 0.15, my + r * 0.02), (mx + r * 0.16, my - r * 0.02)]), fill=self.ink, width=max(2, int(self.ss * 1.15)))

    def ribbon_arc(
        self,
        center: Pt,
        rx: float,
        ry: float,
        a0_deg: float,
        a1_deg: float,
        thickness: float,
        color: RGBA,
        core_color: Optional[RGBA] = None,
        layer: str = "fg",
    ):
        """Draws a tapered anime smear/elemental slash arc."""
        draw = self.d_fg if layer == "fg" else self.d_bg
        steps = 22
        outer = []
        inner = []
        for i in range(steps + 1):
            t = i / steps
            ang = math.radians(lerp(a0_deg, a1_deg, t))
            # Taper at ends
            env = math.sin(t * math.pi)
            th = thickness * env
            ox = center[0] + math.cos(ang) * (rx + th * 0.5)
            oy = center[1] + math.sin(ang) * (ry + th * 0.5)
            ix = center[0] + math.cos(ang) * max(1.0, rx - th * 0.5)
            iy = center[1] + math.sin(ang) * max(1.0, ry - th * 0.5)
            outer.append((ox, oy))
            inner.append((ix, iy))
        poly = outer + list(reversed(inner))
        draw.polygon(self.pts(poly), fill=color)
        if core_color is not None:
            c_outer = []
            c_inner = []
            for i in range(steps + 1):
                t = i / steps
                ang = math.radians(lerp(a0_deg, a1_deg, t))
                th = thickness * 0.42 * math.sin(t * math.pi)
                c_outer.append((center[0] + math.cos(ang) * (rx + th * 0.5), center[1] + math.sin(ang) * (ry + th * 0.5)))
                c_inner.append((center[0] + math.cos(ang) * max(1.0, rx - th * 0.5), center[1] + math.sin(ang) * max(1.0, ry - th * 0.5)))
            draw.polygon(self.pts(c_outer + list(reversed(c_inner))), fill=core_color)

    def finalize(self, outer_glow: Optional[Tuple[RGBA, int]] = None) -> Image.Image:
        inked_body = apply_anime_ink_outline(self.body, ink_color=self.ink, radius=3, outer_glow=outer_glow)
        # Soft blur copies of fg_fx for anime bloom!
        fg_glow = self.fg_fx.filter(ImageFilter.GaussianBlur(radius=self.ss * 1.4))
        comp = Image.new("RGBA", (self.cw, self.ch), (0, 0, 0, 0))
        comp = Image.alpha_composite(comp, self.bg_fx)
        comp = Image.alpha_composite(comp, inked_body)
        comp = Image.alpha_composite(comp, fg_glow)
        comp = Image.alpha_composite(comp, self.fg_fx)
        return comp.resize((self.w, self.h), resample=Image.Resampling.LANCZOS)


def pack_spritesheet(rows: List[List[Image.Image]], cell_w: int, cell_h: int) -> Image.Image:
    max_cols = max(len(r) for r in rows)
    sheet = Image.new("RGBA", (max_cols * cell_w, len(rows) * cell_h), (0, 0, 0, 0))
    for r_idx, row in enumerate(rows):
        for c_idx, frame in enumerate(row):
            sheet.paste(frame, (c_idx * cell_w, r_idx * cell_h))
    return sheet
