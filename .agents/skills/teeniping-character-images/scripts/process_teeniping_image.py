"""티니핑 3단계 캐릭터 이미지를 600x600 투명 배경 RGBA PNG로 변환하는 유틸리티 스크립트."""

import argparse
from collections import deque
from pathlib import Path
from PIL import Image


def remove_white_background(img: Image.Image) -> Image.Image:
    """이미지 테두리에서 시작해 순백색/근백색 배경을 flood-fill로 투명화합니다."""
    w, h = img.size
    px = img.load()

    def is_bg(r: int, g: int, b: int) -> bool:
        return min(r, g, b) >= 238 and (max(r, g, b) - min(r, g, b)) <= 14

    visited = bytearray(w * h)
    q = deque()

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx]:
                    r, g, b, _ = px[nx, ny]
                    if is_bg(r, g, b):
                        visited[idx] = 1
                        q.append((nx, ny))

    # 경계부 안티앨리어싱 처리 (투명 픽셀과 인접한 밝은 중성색 픽셀 반투명화)
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            if min(r, g, b) >= 215 and (max(r, g, b) - min(r, g, b)) <= 18:
                if any(px[nx, ny][3] == 0 for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
                    new_a = max(0, min(255, int((245 - min(r, g, b)) * 6)))
                    px[x, y] = (r, g, b, new_a)

    return img


def process_image(src_path: Path, dst_path: Path, remove_bg: bool = False, size: int = 600, pad: int = 24) -> None:
    """이미지를 불러와 필요 시 배경을 제거하고 정사각형 투명 PNG로 저장합니다."""
    img = Image.open(src_path).convert("RGBA")

    if remove_bg:
        img = remove_white_background(img)

    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)

    cw, ch = img.size
    target = size - pad * 2
    scale = min(target / cw, target / ch)
    nw, nh = int(round(cw * scale)), int(round(ch * scale))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ox = (size - nw) // 2
    oy = (size - nh) // 2
    canvas.paste(resized, (ox, oy), resized)

    dst_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(dst_path, "PNG")
    print(f"저장 완료: {dst_path} ({canvas.size[0]}x{canvas.size[1]}, {canvas.mode})")


def main() -> None:
    parser = argparse.ArgumentParser(description="티니핑 이미지를 600x600 투명 배경 PNG로 변환합니다.")
    parser.add_argument("src", type=Path, help="원본 이미지 경로")
    parser.add_argument("dst", type=Path, help="저장할 PNG 경로")
    parser.add_argument("--remove-bg", action="store_true", help="테두리 흰 배경 투명화 적용")
    parser.add_argument("--size", type=int, default=600, help="출력 정사각형 크기 (기본값: 600)")
    parser.add_argument("--pad", type=int, default=24, help="여백 픽셀 (기본값: 24)")
    args = parser.parse_args()

    process_image(args.src, args.dst, remove_bg=args.remove_bg, size=args.size, pad=args.pad)


if __name__ == "__main__":
    main()
