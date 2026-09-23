#!/usr/bin/env python3
"""Comparison only: two connector geometries for the approved RK letterforms."""
from __future__ import annotations

import base64
import io

import cairosvg
from PIL import Image

from build import SRC, INK, GREEN, PAPER, HAIR, MUTED, svg, text, save_svg, png_from_svg


def letters():
    # The existing Fraunces RK proportions, shifted 1.3 units to center the
    # measured ink bounds at x=50. Bounds: x=11.6..88.4, y=21.2..72.9.
    return f'<g transform="translate(8.7,73) scale(.73,1)">{text("RK",0,0,74,"fraunces",INK,-2)}</g>'


def icon(option):
    if option == 1:
        # Single overhead org-chart bridge. Equal 0.4-unit insets from the
        # centered outer letter bounds, and no bottom-center junction.
        connector='<path d="M12 16V10H88V16" fill="none" stroke="%s" stroke-width="4" stroke-linecap="square" stroke-linejoin="miter"/>' % GREEN
    elif option == 2:
        # Mirrored side brackets. Each ends 4.6 units outside its letter.
        connector=('<path d="M7 35H3V59H7 M93 35H97V59H93" fill="none" '
                   f'stroke="{GREEN}" stroke-width="4" stroke-linecap="square" stroke-linejoin="miter"/>')
    else:
        raise ValueError(option)
    return svg(100,100,letters()+connector,PAPER)


def raster(option,size):
    data=cairosvg.svg2png(bytestring=icon(option).encode(),output_width=size,output_height=size)
    assert Image.open(io.BytesIO(data)).size==(size,size)
    return data


def embedded(data,x,y,size):
    raw=base64.b64encode(data).decode()
    return f'<image x="{x}" y="{y}" width="{size}" height="{size}" href="data:image/png;base64,{raw}"/>'


def pixel_zoom(data):
    im=Image.open(io.BytesIO(data)).convert('RGBA')
    out=io.BytesIO()
    im.resize((144,144),Image.Resampling.NEAREST).save(out,format='PNG')
    return out.getvalue()


def make_sheet():
    w,h=1660,1100
    body=text('RunKilo / connector geometry',70,80,54,'fraunces',INK,-.8)
    body+=text('SAME RK LETTERFORMS    /    TWO PLACEMENTS',72,119,17,'geist',GREEN,1.2)
    body+=f'<path d="M70 143H1590" stroke="{HAIR}" stroke-width="2"/>'
    specs=[
        (1,70,'OPTION 1  /  REFINED CURRENT','One green bridge now sits above the whole RK, centered between its outer letter edges.'),
        (2,850,'OPTION 2  /  TWIN BRACKETS','Two mirrored green brackets flank the RK at equal gaps, centered on the letter height.'),
    ]
    for option,x,label,rationale in specs:
        body+=text(label,x,189,25,'geist',INK,.2)
        body+=text('512 PX',x,229,15,'geist',MUTED,1)
        body+=f'<g transform="translate({x},242) scale(5.12)">{letters()}'
        if option==1:
            body+=f'<path d="M12 16V10H88V16" fill="none" stroke="{GREEN}" stroke-width="4" stroke-linecap="square"/>'
        else:
            body+=f'<path d="M7 35H3V59H7 M93 35H97V59H93" fill="none" stroke="{GREEN}" stroke-width="4" stroke-linecap="square"/>'
        body+='</g>'
        small=raster(option,16)
        body+=text('16 PX / ACTUAL',x+535,229,15,'geist',MUTED,1)
        body+=embedded(small,x+537,250,16)
        body+=text('16 PX / 9X PIXELS',x+535,325,15,'geist',MUTED,1)
        body+=embedded(pixel_zoom(small),x+535,344,144)
        # Same Fraunces pairing shown below the mark studies.
        body+=f'<g transform="translate({x},810) scale(.85)">{letters()}'
        if option==1:
            body+=f'<path d="M12 16V10H88V16" fill="none" stroke="{GREEN}" stroke-width="4"/>'
        else:
            body+=f'<path d="M7 35H3V59H7 M93 35H97V59H93" fill="none" stroke="{GREEN}" stroke-width="4"/>'
        body+='</g>'
        body+=text('RunKilo',x+108,874,59,'fraunces',INK,-1.2)
        body+=text('AI COMPANY RUNNER',x+111,897,12,'geist',MUTED,1.4)
        body+=text(rationale,x,980,16,'geist',MUTED)
    body+=f'<path d="M70 1010H1590" stroke="{HAIR}" stroke-width="2"/>'
    body+=text('Ink #14161A   /   green #17604A   /   paper #FAF9F6',70,1054,15,'geist',MUTED)
    content=svg(w,h,body,PAPER)
    save_svg(SRC/'rk-connector-options.svg',content)
    png_from_svg(SRC/'rk-connector-options.png',content)
    return SRC/'rk-connector-options.png'


if __name__=='__main__':
    print(make_sheet())
