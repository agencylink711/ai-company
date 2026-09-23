#!/usr/bin/env python3
"""Export the approved inverse RK mark for small site lockups."""
from pathlib import Path

from build import PAPER, ROOT, mark, png_from_svg, save_svg, svg


def main():
    artwork = svg(100, 100, mark(0, 0, 100, PAPER, accent=True))
    save_svg(ROOT / 'logo/svg/runkilo-icon-white-green.svg', artwork)
    for size in (512, 1024):
        png_from_svg(ROOT / f'logo/png/runkilo-icon-white-green-{size}w.png', artwork, size, size)

    site_icon = Path(__file__).resolve().parents[4] / 'public/brand/runkilo-icon-mark.png'
    png_from_svg(site_icon, artwork, 1024, 1024)
    print(f'Exported {site_icon} at 1024 × 1024')


if __name__ == '__main__':
    main()
