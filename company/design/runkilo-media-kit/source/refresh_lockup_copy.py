#!/usr/bin/env python3
"""Refresh only side-by-side lockups and the employees-and-experts line."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from build import (
    ROOT, SRC, PAPER, INK, GREEN, FONT_PATHS,
    write_logo_pack, social, fact_sheet_pdf, brand_one_pager_pdf,
    copy_text, lockup_icon_y, CAP_HEIGHT_RATIO, ICON_INK_CENTER,
)


SOCIAL_LOCKUPS = {
    'linkedin/page-banner.png',
    'linkedin/personal-banner.png',
    'x/header.png',
    'facebook/page-cover.png',
    'youtube/channel-art.png',
    'producthunt/gallery.png',
    'github/social-preview.png',
    'og/open-graph.png',
}


def contact_sheet():
    sheet=Image.new('RGB',(1600,1620),PAPER)
    draw=ImageDraw.Draw(sheet)
    title=ImageFont.truetype(str(FONT_PATHS['fraunces']),42)
    label=ImageFont.truetype(str(FONT_PATHS['geist']),19)
    draw.text((48,30),'RunKilo / corrected lockup and copy',font=title,fill=INK)
    specs=[
        ('OPEN GRAPH  /  1200 x 630','og/open-graph.png',95,130),
        ('LINKEDIN PAGE BANNER  /  1128 x 191','linkedin/page-banner.png',785,820),
        ('X HEADER  /  1500 x 500','x/header.png',1040,1070),
    ]
    for heading,rel,label_y,image_y in specs:
        draw.text((48,label_y),heading,font=label,fill=GREEN)
        im=Image.open(ROOT/'social'/rel).convert('RGB')
        sheet.paste(im,(48,image_y))
    path=SRC/'lockup-copy-contact-sheet.png'
    sheet.save(path)
    return path


def verify_alignment():
    # For each side-by-side lockup, the two centers are equal by construction.
    examples=[(73,64,100),(66,60,100),(122,41.76,74),(44.9,34.38,32.47)]
    for baseline,font_size,icon_size in examples:
        icon_y=lockup_icon_y(baseline,font_size,icon_size)
        icon_center=icon_y+ICON_INK_CENTER*icon_size
        cap_center=baseline-CAP_HEIGHT_RATIO*font_size/2
        assert abs(icon_center-cap_center)<1e-8


if __name__=='__main__':
    verify_alignment()
    write_logo_pack({'horizontal','slogan'})
    social(SOCIAL_LOCKUPS)
    fact_sheet_pdf()
    brand_one_pager_pdf()
    copy_text()
    print(contact_sheet())
