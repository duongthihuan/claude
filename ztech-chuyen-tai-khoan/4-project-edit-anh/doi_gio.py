#!/usr/bin/env python3
"""Thay dòng ngày giờ trên ảnh camera, giữ nguyên font, cỡ chữ và màu.

Cách dùng:
    python3 doi_gio.py <ảnh.jpg> "<nội dung mới>" [ảnh_ra.jpg]
Ví dụ:
    python3 doi_gio.py Camera1.jpg "07/01/1970 Wed 21:06:40"

Script tự nhận ra loại camera (Camera1: chữ nhỏ, Camera2: chữ to) và màu
chữ của từng ký tự (camera tự đổi chữ trắng/đen theo nền),
tự đọc dòng chữ cũ, xóa đi, vá nền rồi viết lại nội dung mới.
"""
import sys
import numpy as np
import cv2

# Font bitmap 8x10 của camera (mỗi chuỗi = 10 hàng, '#' = điểm sáng)
FONT = {
 '-': "........ ........ ........ ........ ........ #######. ........ ........ ........ ........",
 '/': "........ ........ ......#. .....##. ....##.. ...##... ..##.... .##..... ##...... #.......",
 '0': "..###... .##.##.. ##...##. ##...##. ##.#.##. ##.#.##. ##...##. ##...##. .##.##.. ..###...",
 '1': "...##... ..###... .####... ...##... ...##... ...##... ...##... ...##... ...##... .######.",
 '2': ".#####.. ##...##. .....##. ....##.. ...##... ..##.... .##..... ##...... ##...##. #######.",
 '3': ".#####.. ##...##. .....##. .....##. ..####.. .....##. .....##. .....##. ##...##. .#####..",
 '4': "....##.. ...###.. ..####.. .##.##.. ##..##.. #######. ....##.. ....##.. ....##.. ...####.",
 '5': "#######. ##...... ##...... ##...... ######.. .....##. .....##. .....##. ##...##. .#####..",
 '6': "..###... .##..... ##...... ##...... ######.. ##...##. ##...##. ##...##. ##...##. .#####..",
 '7': "#######. ##...##. .....##. .....##. ....##.. ...##... ..##.... ..##.... ..##.... ..##....",
 '8': ".#####.. ##...##. ##...##. ##...##. .#####.. ##...##. ##...##. ##...##. ##...##. .#####..",
 '9': ".#####.. ##...##. ##...##. ##...##. .######. .....##. .....##. .....##. ....##.. .####...",
 ':': "........ ........ ...##... ...##... ........ ........ ........ ...##... ...##... ........",
 # Chữ cho thứ trong tuần: Mon Tue Wed Thu Fri Sat Sun
 'M': "##...##. ###.###. #######. ##.#.##. ##.#.##. ##...##. ##...##. ##...##. ##...##. ##...##.",
 'T': ".######. .######. .#.##.#. ...##... ...##... ...##... ...##... ...##... ...##... ..####..",
 'W': "##...##. ##...##. ##...##. ##...##. ##.#.##. ##.#.##. ##.#.##. ##.#.##. #######. .##.##..",
 'F': "#######. ##...... ##...... ##...... ######.. ##...... ##...... ##...... ##...... ##......",
 'S': ".#####.. ##...##. ##...##. .##..... ..###... ....##.. .....##. ##...##. ##...##. .#####..",
 'a': "........ ........ ........ .####... ....##.. .#####.. ##..##.. ##..##.. ##..##.. .###.##.",
 'd': "....###. .....##. .....##. .######. ##...##. ##...##. ##...##. ##...##. ##...##. .###.##.",
 'e': "........ ........ ........ .#####.. ##...##. #######. ##...... ##...... ##...##. .#####..",
 'h': "###..... .##..... .##..... .##.##.. .###.##. .##..##. .##..##. .##..##. .##..##. ###..##.",
 'i': "...##... ...##... ........ ..###... ...##... ...##... ...##... ...##... ...##... .######.",
 'n': "........ ........ ........ ##.###.. .##..##. .##..##. .##..##. .##..##. .##..##. .##..##.",
 'o': "........ ........ ........ .#####.. ##...##. ##...##. ##...##. ##...##. ##...##. .#####..",
 'r': "........ ........ ........ ##.###.. .###.##. .##..... .##..... .##..... .##..... ####....",
 't': "...#.... ..##.... ..##.... ######.. ..##.... ..##.... ..##.... ..##.... ..##.##. ...###..",
 'u': "........ ........ ........ ##..##.. ##..##.. ##..##.. ##..##.. ##..##.. ##..##.. .###.##.",
 ' ': " ".join(["........"] * 10),
}
G = {k: np.array([[c == '#' for c in row] for row in v.split()]) for k, v in FONT.items()}

# Vị trí dòng chữ của từng loại camera: (x bắt đầu, y bắt đầu, độ phóng to)
CAMERAS = {
    'HS2 Camera1 (1280x720, chữ nhỏ)': (32, 44, 2),
    'HS2 Camera2 (1280x720, chữ to)': (48, 46, 3),
    'MC2 Camera1 (2688x1520)': (64, 88, 4),
    'MC2 Camera2 (2560x1440)': (0, 88, 4),
}
MAX_CHARS = 23


def match_cell(cell, s):
    """So 1 ô chữ với bộ font, thử cả chữ trắng lẫn chữ đen.
    Trả về (ký tự, màu 'W'/'B', điểm tách nền)."""
    c = cell.reshape(10, s, 8, s).mean((1, 3))
    best = (' ', None, 0.0)
    for k, g in G.items():
        if k == ' ':
            continue
        on, off = c[g], c[~g]
        d = on.mean() - off.mean()
        sc = abs(d) / np.sqrt(on.var() + off.var() + 100)
        if sc > best[2]:
            best = (k, 'W' if d > 0 else 'B', sc)
    return best if best[2] > 1.5 else (' ', None, best[2])


def read_old_text(L, X0, Y0, s):
    """Đọc dòng chữ cũ: trả về (danh sách (ký tự, màu), độ tin cậy)."""
    cells, total = [], 0.0
    for i in range(MAX_CHARS):
        x = X0 + 8 * s * i
        cell = L[Y0:Y0 + 10 * s, x:x + 8 * s]
        if cell.shape != (10 * s, 8 * s):
            break
        k, pol, sc = match_cell(cell, s)
        cells.append((k, pol))
        total += min(sc, 4)
    return cells, total / MAX_CHARS


def bitmap(text, s, X0, Y0, shape, only=None):
    m = np.zeros(shape, bool)
    for i, ch in enumerate(text):
        if only is not None and i not in only:
            continue
        y, x = np.where(np.kron(G[ch], np.ones((s, s), bool)))
        yy, xx = Y0 + y, X0 + 8 * s * i + x
        ok = (yy < shape[0]) & (xx < shape[1])
        m[yy[ok], xx[ok]] = True
    return m


def save_like_original(src, out_bgr, dst):
    """Lưu JPEG với đúng mức nén của ảnh gốc để dung lượng giống bản gốc."""
    from PIL import Image
    orig = Image.open(src)
    orig.load()
    if orig.format == 'JPEG' and getattr(orig, 'quantization', None):
        orig.paste(Image.fromarray(cv2.cvtColor(out_bgr, cv2.COLOR_BGR2RGB)))
        orig.save(dst, 'JPEG', qtables=orig.quantization, subsampling='keep')
    else:
        cv2.imwrite(dst, out_bgr, [cv2.IMWRITE_JPEG_QUALITY, 95])


def main():
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    src, new = sys.argv[1], sys.argv[2]
    dst = sys.argv[3] if len(sys.argv) > 3 else src.rsplit('.', 1)[0] + '_edit.jpg'
    bad = [c for c in new if c not in G]
    if bad:
        sys.exit(f"Chưa có mẫu chữ cho: {''.join(sorted(set(bad)))}")

    bgr = cv2.imread(src)
    L = bgr.mean(2)
    results = {name: read_old_text(L, *cfg) for name, cfg in CAMERAS.items()}
    name = max(results, key=lambda n: results[n][1])
    cells, conf = results[name]
    X0, Y0, s = CAMERAS[name]
    old = ''.join(k for k, _ in cells)
    pols = ''.join((p or '.') for _, p in cells)
    print(f"{src}: {name} | chữ cũ: '{old.rstrip()}' | màu: {pols.lower()} (w=trắng, b=đen) | tin cậy {conf:.1f}")
    if conf < 2.0:
        print("  CẢNH BÁO: độ tin cậy thấp, kiểm tra lại ảnh kết quả.")

    white = [i for i, (_, p) in enumerate(cells) if p == 'W']
    black = [i for i, (_, p) in enumerate(cells) if p == 'B']
    mw, mb = bitmap(old, s, X0, Y0, L.shape, white), bitmap(old, s, X0, Y0, L.shape, black)
    col_w = np.median(bgr[mw], 0).astype(int).tolist() if mw.any() else [250, 250, 250]
    col_b = np.median(bgr[mb], 0).astype(int).tolist() if mb.any() else [10, 10, 10]

    mask = cv2.dilate((mw | mb).astype(np.uint8) * 255, np.ones((2 * s + 1, 2 * s + 1), np.uint8))
    out = cv2.inpaint(bgr, mask, 6, cv2.INPAINT_TELEA)
    Lc = out.mean(2)
    for i, ch in enumerate(new):
        if ch == ' ':
            continue
        pol = cells[i][1] if i < len(cells) else None
        if pol is None:  # ô cũ trống: chọn màu theo độ sáng nền như camera
            x = X0 + 8 * s * i
            pol = 'B' if Lc[Y0:Y0 + 10 * s, x:x + 8 * s].mean() > 140 else 'W'
        out[bitmap(new, s, X0, Y0, L.shape, {i})] = col_w if pol == 'W' else col_b
    save_like_original(src, out, dst)
    print(f"  -> đã lưu {dst}: '{new}'")


if __name__ == '__main__':
    main()
