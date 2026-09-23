#!/usr/bin/env python3
"""Generate only the RunKilo RK/team concept comparison sheet."""
from __future__ import annotations

import base64
import io
from pathlib import Path

import cairosvg
from PIL import Image

from build import ROOT, SRC, INK, PAPER, GREEN, HAIR, MUTED, svg, text, save_svg, png_from_svg


def modular_rk(color=INK):
    r = ('11110','10001','10001','11110','10100','10010','10001')
    k = ('10001','10010','10100','11000','10100','10010','10001')
    bits=[]
    for offset, pattern in ((4,r),(52,k)):
        for row,line in enumerate(pattern):
            for col,ch in enumerate(line):
                if ch=='1':
                    bits.append(f'<rect x="{offset+col*9}" y="{12+row*11}" width="8" height="9"/>')
    return f'<g fill="{color}">{"".join(bits)}</g>'


def linked_monogram():
    # The lower connector is the single green structural element.
    letters=text('RK',0,0,74,'fraunces',PAPER,-2)
    return (f'<rect width="100" height="100" rx="16" fill="{INK}"/>'
            f'<g transform="translate(10,73) scale(.73,1)" stroke="{PAPER}" stroke-width=".5" stroke-linejoin="round">{letters}</g>'
            f'<path d="M42 75V82H65V75" fill="none" stroke="{GREEN}" stroke-width="4" stroke-linecap="square"/>')


def branch_rk(color=INK):
    # Continuous letter strokes follow org-chart branches; the square joints
    # are the agents that make each branch work.
    paths=[
        'M15 19V81','M15 19H40V49H15','M31 49L49 81',
        'M61 19V81','M61 51L87 19','M61 51L88 81',
    ]
    joints=[(15,19),(40,19),(40,49),(15,49),(61,51),(87,19),(88,81)]
    body=''.join(f'<path d="{d}" fill="none"/>' for d in paths)
    body+=''.join(f'<rect x="{x-5}" y="{y-5}" width="10" height="10" stroke="none"/>' for x,y in joints)
    return f'<g fill="{color}" stroke="{color}" stroke-width="8" stroke-linecap="square" stroke-linejoin="miter">{body}</g>'


CONCEPTS=[
    ('01 / MODULAR RK','Both letterforms are assembled from agent-sized units; each unit carries a legible part of the monogram.',modular_rk),
    ('02 / LINKED MONOGRAM','A print-like RK is joined by one green org-chart bracket, making the team connection part of the letters.',linked_monogram),
    ('03 / BRANCH RK','Solid RK strokes branch through square agent junctions, creating an org-chart rhythm without a grid.',branch_rk),
]


def icon_svg(fn, size, dark=False):
    if fn is linked_monogram:
        body=fn()
        ground=PAPER
    else:
        body=fn(PAPER if dark else INK)
        ground=INK if dark else PAPER
    return svg(100,100,body,ground)


def raster_16(fn,dark=False):
    data=cairosvg.svg2png(bytestring=icon_svg(fn,16,dark).encode(),output_width=16,output_height=16)
    im=Image.open(io.BytesIO(data)).convert('RGBA')
    assert im.size==(16,16)
    return data


def embedded_image(data,x,y,draw_size):
    encoded=base64.b64encode(data).decode()
    return (f'<image x="{x}" y="{y}" width="{draw_size}" height="{draw_size}" '
            f'href="data:image/png;base64,{encoded}" style="image-rendering:pixelated"/>')


def pixel_zoom(data):
    im=Image.open(io.BytesIO(data)).convert('RGBA')
    zoom=im.resize((192,192),Image.Resampling.NEAREST)
    out=io.BytesIO();zoom.save(out,format='PNG')
    return out.getvalue()


def make_sheet():
    w,h=1770,2280
    body=text('RunKilo / RK composed of agents',80,88,54,'fraunces',INK,-.8)
    body+=text('THREE FUSIONS    /    ACTUAL SIZE COMPARISON',82,135,18,'geist',GREEN,1.4)
    body+=f'<path d="M80 159H1690" stroke="{HAIR}" stroke-width="2"/>'
    col=(80,765,1040,1260)
    for i,(title,rationale,fn) in enumerate(CONCEPTS):
        y=185+i*660
        body+=text(title,80,y+48,29,'geist',INK,.3)
        body+=text('512 PX',col[0],y+91,15,'geist',MUTED,1.2)
        body+=text('64 PX',col[1],y+91,15,'geist',MUTED,1.2)
        body+=text('16 PX',col[2],y+91,15,'geist',MUTED,1.2)
        body+=text('16 PX / 12X PIXEL VIEW',col[3],y+91,15,'geist',MUTED,1.2)
        body+=f'<g transform="translate({col[0]},{y+105}) scale(5.12)">{fn()}</g>'
        body+=f'<g transform="translate({col[1]},{y+132}) scale(.64)">{fn()}</g>'
        raw=raster_16(fn)
        raw_dark=raster_16(fn,True)
        body+=embedded_image(raw,col[2],y+138,16)
        body+=embedded_image(raw_dark,col[2]+37,y+138,16)
        body+=embedded_image(pixel_zoom(raw),col[3],y+122,192)
        body+=text('paper',col[2],y+181,13,'geist',MUTED)
        body+=text('ink',col[2]+37,y+181,13,'geist',MUTED)
        body+=text(rationale,80,y+642,20,'geist',MUTED)
        body+=f'<path d="M80 {y+656}H1690" stroke="{HAIR}" stroke-width="2"/>'
    body+=text('Ink #14161A   /   Green #17604A   /   Paper #FAF9F6',80,2250,16,'geist',MUTED)
    content=svg(w,h,body,PAPER)
    save_svg(SRC/'concept-directions-v2.svg',content)
    png_from_svg(SRC/'concept-directions-v2.png',content)
    return SRC/'concept-directions-v2.png'


if __name__=='__main__':
    print(make_sheet())
