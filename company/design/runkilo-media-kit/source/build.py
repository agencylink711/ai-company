#!/usr/bin/env python3
"""Build the RunKilo media kit from vector geometry and outlined type."""
from __future__ import annotations

import io
import math
from pathlib import Path
from xml.sax.saxutils import escape

import cairosvg
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as RLFont

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'source'
INK = '#14161A'
PAPER = '#FAF9F6'
GREEN = '#17604A'
HAIR = '#E8E4DD'
MUTED = '#5B5F66'
WHITE = '#FFFFFF'
PROOF_LINE = 'Hire a tailored team of AI employees & experts.'

def font_file(name, weight=500):
    path = SRC / 'fonts' / f'{name}-latin.woff2'
    target = SRC / 'fonts' / f'{name}-{weight}.ttf'
    if target.exists():
        return target
    font = TTFont(path)
    font.flavor = None
    if 'fvar' in font:
        font = instantiateVariableFont(font, {'wght': weight}, inplace=False)
    font.save(target)
    return target

FONT_PATHS = {key: font_file(key, weight) for key, weight in [('fraunces',500),('geist',400),('geist-mono',400)]}
FONTS = {key: TTFont(path) for key, path in FONT_PATHS.items()}
for key, path in FONT_PATHS.items():
    pdfmetrics.registerFont(RLFont(key, str(path)))

# The RK artwork's ink bounds center at y=47 in its 100-unit canvas.
# Fraunces capitals are 70% of the em. Match those two optical centers.
CAP_HEIGHT_RATIO = FONTS['fraunces']['OS/2'].sCapHeight / FONTS['fraunces']['head'].unitsPerEm
ICON_INK_CENTER = .47

def lockup_icon_y(wordmark_baseline, wordmark_size, icon_size):
    return wordmark_baseline - CAP_HEIGHT_RATIO * wordmark_size / 2 - ICON_INK_CENTER * icon_size

def svg(w, h, body, bg=None):
    ground = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{ground}{body}</svg>'

def save_svg(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding='utf-8')

def png_from_svg(path, content, w=None, h=None):
    path.parent.mkdir(parents=True, exist_ok=True)
    cairosvg.svg2png(bytestring=content.encode(), write_to=str(path), output_width=w, output_height=h)

def text_path(text, x, y, size, font='geist', color=INK, tracking=0):
    """SVG outlines of text; x/y are baseline coordinates."""
    f = FONTS[font]
    cmap = f.getBestCmap()
    glyphset = f.getGlyphSet()
    units = f['head'].unitsPerEm
    scale = size / units
    cursor = 0.0
    paths = []
    for char in text:
        glyph_name = cmap.get(ord(char), cmap.get(ord('?')))
        if glyph_name is None:
            continue
        pen = SVGPathPen(glyphset)
        glyphset[glyph_name].draw(pen)
        d = pen.getCommands()
        if d:
            paths.append(f'<path d="{d}" transform="translate({cursor:.3f},0)"/>')
        cursor += f['hmtx'][glyph_name][0] + tracking / scale
    return f'<g fill="{color}" transform="translate({x:.2f},{y:.2f}) scale({scale:.7f},{-scale:.7f})">{"".join(paths)}</g>', cursor * scale

def text(text, x, y, size, font='geist', color=INK, tracking=0, center=False):
    markup, width = text_path(text, 0, 0, size, font, color, tracking)
    if center:
        x -= width / 2
    return f'<g transform="translate({x:.2f},{y:.2f})">{markup}</g>'

def mark(x, y, size, color=INK, accent=False, mono=False):
    """Approved Option 2: Fraunces RK flanked by mirrored structural brackets."""
    scale = size / 100
    letters = text('RK',0,0,74,'fraunces',color,-2)
    bracket_color = GREEN if accent and not mono else color
    return (f'<g transform="translate({x},{y}) scale({scale})">'
            + f'<g transform="translate(8.7,73) scale(.73,1)">{letters}</g>'
            + f'<path d="M7 35H3V59H7 M93 35H97V59H93" fill="none" stroke="{bracket_color}" stroke-width="4" stroke-linecap="square" stroke-linejoin="miter"/>'
            + '</g>')

def tile(x, y, size, color=INK, glyph=PAPER, radius=16, accent=False):
    return mark(x, y, size, color, accent)

def logo_body(kind, color=INK, accent=False, mono=False):
    if kind == 'icon':
        return mark(0, 0, 100, color, accent, mono), 100, 100
    if kind == 'wordmark':
        return text('RunKilo', 4, 74, 64, 'fraunces', color, -1.3), 310, 100
    if kind == 'horizontal':
        return mark(0, lockup_icon_y(73,64,100), 100, color, accent, mono) + text('RunKilo', 119, 73, 64, 'fraunces', color, -1.3), 430, 100
    if kind == 'stacked':
        return mark(155, 8, 100, color, accent, mono) + text('RunKilo', 205, 194, 64, 'fraunces', color, -1.3, True), 410, 220
    if kind == 'slogan':
        return mark(0, lockup_icon_y(66,60,100), 100, color, accent, mono) + text('RunKilo', 119, 66, 60, 'fraunces', color, -1.3) + text('AI COMPANY RUNNER', 124, 91, 12, 'geist', color, 1.8), 450, 110
    raise ValueError(kind)

def write_logo_pack(only_kinds=None):
    variants = ['horizontal','stacked','icon','wordmark','slogan']
    if only_kinds is not None:
        variants = [kind for kind in variants if kind in only_kinds]
    editions = {'ink':(INK,False,None),'white':(PAPER,False,None),'green':(INK,True,None)}
    for kind in variants:
        for name, (color, accent, bg) in editions.items():
            body, w, h = logo_body(kind, color, accent)
            content = svg(w, h, body, bg)
            stem = f'runkilo-{"logo-" if kind in ("horizontal","stacked","slogan") else ""}{kind}-{name}'
            save_svg(ROOT/'logo/svg'/f'{stem}.svg', content)
            for width in (512,1024,2048):
                png_from_svg(ROOT/'logo/png'/f'{stem}-{width}w.png',content,width,round(width*h/w))
    for kind in variants:
        for name,bg,fg in [('mono-light',PAPER,INK),('mono-dark',INK,PAPER)]:
            body,w,h=logo_body(kind,fg,mono=True)
            content=svg(w,h,body,bg)
            stem=f'runkilo-{"logo-" if kind in ("horizontal","stacked","slogan") else ""}{kind}-{name}'
            save_svg(ROOT/'logo/svg'/f'{stem}.svg',content)
            for width in (512,1024,2048):
                png_from_svg(ROOT/'logo/png'/f'{stem}-{width}w.png',content,width,round(width*h/w))

def favicon():
    d=ROOT/'favicon'; d.mkdir(exist_ok=True)
    for size in (16,32,48):
        # Enlarged, optically adjusted glyph on a transparent field.
        content=svg(size,size,mark(0,0,size,INK,True))
        if size in (16,32): png_from_svg(d/f'favicon-{size}.png',content)
        else: png_from_svg(d/'favicon-48.png',content)
        if size in (16,32):
            png_from_svg(d/f'favicon-{size}-dark.png',svg(size,size,mark(0,0,size,PAPER,True)))
    ims=[Image.open(d/f'favicon-{s}.png') for s in (16,32,48)]
    ims[-1].save(d/'favicon.ico',format='ICO',sizes=[(16,16),(32,32),(48,48)],append_images=ims[:-1])
    for name,size,bg,pad in [
        ('apple-touch-icon.png',180,INK,0),('icon-192.png',192,INK,0),
        ('icon-512.png',512,INK,0),('icon-192-maskable.png',192,INK,.2),
        ('icon-512-maskable.png',512,INK,.2),('app-icon.png',1024,INK,.08)]:
        inner=size*(1-2*pad)
        body=mark(size*pad,size*pad,inner,PAPER,True)
        png_from_svg(d/name,svg(size,size,body,bg))
    save_svg(d/'safari-pinned-tab.svg',svg(100,100,mark(0,0,100,'#000000',mono=True)))

def banner(w,h,kind='standard',dark=False):
    bg=INK if dark else PAPER
    fg=PAPER if dark else INK
    margin=max(24,int(w*.055))
    head=min(58,max(28,w*.051))
    if h < 260:
        logo_size=min(34,h*.17)
        top=max(12,h*.09)
        wordmark_size=min(35,h*.18)
        wordmark_baseline=top+logo_size*.86
        body=mark(margin,lockup_icon_y(wordmark_baseline,wordmark_size,logo_size),logo_size,fg,True)
        body+=text('RunKilo',margin+logo_size+12,wordmark_baseline,wordmark_size,'fraunces',fg,-.6)
        body+=f'<path d="M{margin} {int(h*.35)}H{w-margin}" stroke="{HAIR}" stroke-width="2"/>'
        body+=text('AI Company Runner',margin,int(h*.68),min(39,h*.20),'fraunces',fg,-.5)
        body+=text(PROOF_LINE,margin,int(h*.88),min(18,h*.092),'geist',fg)
        return svg(w,h,body,bg)
    body=f'<path d="M{margin} {int(h*.23)}H{w-margin}" stroke="{HAIR if not dark else MUTED}" stroke-width="2"/>'
    logo_size=min(74,h*.16)
    wordmark_size=head*.72
    wordmark_baseline=int(h*.23)-22
    body+=mark(margin,lockup_icon_y(wordmark_baseline,wordmark_size,logo_size),logo_size,fg,True)
    body+=text('RunKilo',margin+logo_size+12,wordmark_baseline,wordmark_size,'fraunces',fg,-.6)
    if kind == 'personal':
        body+=text('AI Company Runner',margin,int(h*.58),head,'fraunces',fg,-.8)
        body+=text(PROOF_LINE,margin,int(h*.76),head*.31,'geist',fg)
    elif kind == 'proof':
        body+=text('AI Company Runner',margin,int(h*.52),head*1.05,'fraunces',fg,-.8)
        body+=text(PROOF_LINE,margin,int(h*.67),head*.36,'geist',fg)
        body+=text('Live product. Live billing. A 13-agent AI company operating the business.',margin,int(h*.78),head*.24,'geist',fg)
    elif kind == 'gallery':
        body+=text('Your company has',margin,int(h*.56),head*1.35,'fraunces',fg,-.8)
        body+=text('a new team.',margin,int(h*.71),head*1.35,'fraunces',fg,-.8)
        body+=text(PROOF_LINE,margin,int(h*.84),head*.37,'geist',fg)
    else:
        body+=text('AI Company Runner',margin,int(h*.61),head,'fraunces',fg,-.8)
        body+=text(PROOF_LINE,margin,int(h*.78),head*.30,'geist',fg)
    return svg(w,h,body,bg)

def avatar(size,dark=False):
    bg=INK if dark else PAPER
    fg=PAPER if dark else INK
    return svg(size,size,mark(0,0,size,fg,True),bg)

def social(only=None):
    specs={
        'linkedin/company-logo-light.png':(400,400,'avatar',False),
        'linkedin/company-logo-dark.png':(400,400,'avatar',True),
        'linkedin/page-banner.png':(1128,191,'standard',False),
        'linkedin/personal-banner.png':(1584,396,'personal',False),
        'x/avatar.png':(800,800,'avatar',False),
        'x/header.png':(1500,500,'standard',False),
        'facebook/page-logo.png':(720,720,'avatar',False),
        'facebook/page-cover.png':(820,312,'standard',False),
        'instagram/profile.png':(320,320,'avatar',False),
        'youtube/channel-art.png':(2560,1440,'youtube',False),
        'producthunt/logo.png':(240,240,'avatar',False),
        'producthunt/gallery.png':(1270,760,'gallery',True),
        'github/avatar.png':(500,500,'avatar',False),
        'github/social-preview.png':(1280,640,'standard',False),
        'og/open-graph.png':(1200,630,'proof',False),
    }
    for rel,(w,h,kind,dark) in specs.items():
        if only is not None and rel not in only:
            continue
        if kind=='avatar': content=avatar(w,dark)
        elif kind=='youtube':
            # Key content is entirely within the centered 1546 x 423 zone.
            b=banner(1546,423,'standard')
            inner=b[b.index('>',b.index('<svg'))+1:b.rindex('</svg>')]
            content=svg(w,h,f'<g transform="translate(507,508)">{inner}</g>',PAPER)
        else: content=banner(w,h,kind,dark)
        p=ROOT/'social'/rel
        save_svg(p.with_suffix('.svg'),content)
        png_from_svg(p,content)

def concept_sheet():
    from connector_options import make_sheet
    import shutil
    make_sheet()
    shutil.copyfile(SRC/'rk-connector-options.svg',SRC/'concept-directions.svg')
    shutil.copyfile(SRC/'rk-connector-options.png',SRC/'concept-directions.png')

def palette_and_type():
    w,h=1400,520
    boxes=[('INK',INK),('PAPER',PAPER),('GREEN',GREEN),('HAIRLINE',HAIR),('MUTED',MUTED)]
    body=text('RunKilo / core palette',48,66,42,'fraunces',INK,-.5)
    for i,(label,color) in enumerate(boxes):
        x=48+i*272
        body+=f'<rect x="{x}" y="110" width="245" height="218" fill="{color}" stroke="{HAIR}"/>'
        body+=text(label,x,366,21,'geist',INK,1)
        body+=text(color,x,394,17,'geist-mono',MUTED)
    body+=text('Fraunces',48,469,44,'fraunces',INK)
    body+=text('Geist / AI Company Runner',390,463,24,'geist',INK)
    body+=text('Geist Mono 0123456789',890,462,20,'geist-mono',INK)
    content=svg(w,h,body,PAPER)
    save_svg(ROOT/'source/palette-and-type.svg',content)
    png_from_svg(ROOT/'brand/palette.png',content)
    png_from_svg(ROOT/'brand/type-specimen.png',content)

def pdf_header(c,w,h,title,kicker):
    c.setFillColor(HexColor(PAPER));c.rect(0,0,w,h,fill=1,stroke=0)
    c.setFillColor(HexColor(GREEN));c.setFont('geist',9);c.drawString(42,h-47,kicker)
    c.setFillColor(HexColor(INK));c.setFont('fraunces',30);c.drawString(42,h-94,title)
    c.setStrokeColor(HexColor(HAIR));c.line(42,h-109,w-42,h-109)

def pdf_mark(c,x,y,size,accent=True):
    c.saveState()
    c.saveState()
    c.translate(x+size*.087,y+size*.27);c.scale(.73,1)
    c.setFillColor(HexColor(INK));c.setFont('fraunces',size*.74)
    c.drawString(0,0,'RK')
    c.restoreState()
    c.setStrokeColor(HexColor(GREEN if accent else INK));c.setLineWidth(size*.04)
    path=c.beginPath()
    path.moveTo(x+size*.07,y+size*.65)
    path.lineTo(x+size*.03,y+size*.65)
    path.lineTo(x+size*.03,y+size*.41)
    path.lineTo(x+size*.07,y+size*.41)
    path.moveTo(x+size*.93,y+size*.65)
    path.lineTo(x+size*.97,y+size*.65)
    path.lineTo(x+size*.97,y+size*.41)
    path.lineTo(x+size*.93,y+size*.41)
    c.drawPath(path,stroke=1,fill=0)
    c.restoreState()

def fact_sheet_pdf():
    # Fact sheet
    p=ROOT/'press/fact-sheet.pdf';p.parent.mkdir(exist_ok=True)
    c=canvas.Canvas(str(p),pagesize=A4);w,h=A4
    pdf_header(c,w,h,'RunKilo / fact sheet','AI COMPANY RUNNER')
    y=h-146
    sections=[('What it does',[PROOF_LINE,'RunKilo organizes the team in an org chart to run company operations.']),('Who it serves',['Solo founders, agencies, and small companies.']),('Product proof',['Live product and live billing. A 13-agent RunKilo team operates','the company business.']),('Plans',['Starter: EUR 0 / month','Pro: EUR 79 / month','Scale: EUR 249 / month','Concierge: custom pricing']),('Company',['Founded: 2026','Headquarters: Germany','Website: runkilo.com','Contact: hello@runkilo.com'])]
    for head,lines in sections:
        c.setFillColor(HexColor(GREEN));c.setFont('geist',10);c.drawString(42,y,head.upper());y-=25
        c.setFillColor(HexColor(INK));c.setFont('geist',11)
        for line in lines:c.drawString(42,y,line);y-=17
        y-=20
    c.setStrokeColor(HexColor(HAIR));c.line(42,52,w-42,52)
    c.setFillColor(HexColor(MUTED));c.setFont('geist',8);c.drawString(42,37,'RunKilo / Press fact sheet / 2026')
    c.save()
def usage_rules_pdf():
    # Usage rules
    p=ROOT/'press/brand-usage-rules.pdf';c=canvas.Canvas(str(p),pagesize=A4);w,h=A4
    pdf_header(c,w,h,'Logo / usage rules','RUNKILO BRAND SYSTEM')
    pdf_mark(c,w-94,h-101,48)
    y=h-145
    rows=[('Clearspace','Leave at least 25% of mark height free on every side.'),('Minimum sizes','Icon: 16 px. Wordmark: 120 px wide.'),('Approved grounds','Paper #FAF9F6, white surface #FFFFFF, ink #14161A.'),('Primary','Use ink on paper. Use paper-colored artwork on ink.'),('Accent','The two mirrored brackets are green #17604A. Add no other green.'),('Use','Keep proportions, exact RunKilo spelling and clean contrast.'),('Avoid','Recoloring, rotation, outlines, shadows, busy photos, stretching.')]
    for head,line in rows:
        c.setFillColor(HexColor(GREEN));c.setFont('geist',10);c.drawString(42,y,head.upper());y-=23
        c.setFillColor(HexColor(INK));c.setFont('geist',11);c.drawString(42,y,line);y-=46
    c.setFillColor(HexColor(MUTED));c.setFont('geist',9);c.drawString(42,74,'For press use: hello@runkilo.com')
    c.save()
def brand_one_pager_pdf():
    # Brand one pager landscape
    p=ROOT/'brand/brand-one-pager.pdf';p.parent.mkdir(exist_ok=True)
    c=canvas.Canvas(str(p),pagesize=landscape(A4));w,h=landscape(A4)
    pdf_header(c,w,h,'RunKilo / visual identity','AI COMPANY RUNNER')
    wordmark_baseline=h-265
    mark_y=wordmark_baseline + CAP_HEIGHT_RATIO*48/2 - (1-ICON_INK_CENTER)*100
    pdf_mark(c,44,mark_y,100)
    c.setFillColor(HexColor(INK));c.setFont('fraunces',48);c.drawString(166,wordmark_baseline,'RunKilo')
    c.setFont('geist',12);c.drawString(168,h-293,'AI COMPANY RUNNER')
    colors=[('Ink',INK),('Paper',PAPER),('Green',GREEN),('Hairline',HAIR),('Muted',MUTED)]
    for i,(name,col) in enumerate(colors):
        x=44+i*151;c.setFillColor(HexColor(col));c.setStrokeColor(HexColor(HAIR));c.rect(x,169,132,68,fill=1,stroke=1)
        c.setFillColor(HexColor(INK));c.setFont('geist',9);c.drawString(x,151,name)
        c.setFont('geist-mono',8);c.drawString(x,137,col)
    c.setStrokeColor(HexColor(HAIR));c.line(44,115,w-44,115)
    c.setFillColor(HexColor(INK));c.setFont('fraunces',24);c.drawString(44,75,'Fraunces')
    c.setFont('geist',17);c.drawString(300,76,'Geist / body')
    c.setFont('geist-mono',13);c.drawString(555,78,'Geist Mono / data')
    c.save()

def pdfs():
    fact_sheet_pdf();usage_rules_pdf();brand_one_pager_pdf()

def copy_text():
    (ROOT/'press/press-blurbs.md').write_text((SRC/'press-blurbs.md').read_text(encoding='utf-8'), encoding='utf-8')
    (ROOT/'press/email-signature.html').write_text('''<table role="presentation" cellpadding="0" cellspacing="0" width="600" style="width:600px;max-width:100%;border-top:1px solid #E8E4DD;font-family:Arial,sans-serif;color:#14161A"><tr><td style="padding:16px 0 4px"><img src="cid:runkilo-logo" width="170" height="40" alt="RunKilo" style="display:block;border:0;width:170px;height:40px"></td></tr><tr><td style="font-size:13px;padding:0 0 10px">AI Company Runner</td></tr><tr><td style="border-top:1px solid #E8E4DD;padding-top:10px;font-size:13px">[Your name] &nbsp;·&nbsp; <a href="https://www.runkilo.com" style="color:#17604A;text-decoration:none">runkilo.com</a></td></tr></table>''',encoding='utf-8')


def selected_direction_docs():
    (SRC/'rationale.md').write_text('''# Selected logo: RK with twin brackets

The Fraunces RK remains the hero. Option 2 of the connector geometry study was selected: two mirrored brackets flank the letters at equal gaps and the same vertical position. They suggest org-chart edges reaching toward the monogram, representing the AI agents that run a company together. The mark is ink on paper, with green brackets in the primary edition. The inverse is paper on ink.

The earlier three-way RK/team exploration is preserved in `concept-directions-v2.svg` and `.png`. The approved geometry comparison is in `rk-connector-options.svg` and `.png`. Its 16 px previews show the letters and side brackets without crowding. Option 1 placed one bracket overhead; Option 2 creates more balanced, structural framing.

Use `runkilo-logo-horizontal-green.svg` as the primary full-color logo on paper. Use the ink edition for one-color applications, and the mono editions for strict one-color reproduction. The wordmark stays Fraunces `RunKilo`; the exact slogan is `AI Company Runner`.
''',encoding='utf-8')
    (ROOT/'README.md').write_text('''# RunKilo media kit

Selected direction: Fraunces RK flanked by mirrored org-chart brackets, Option 2 of `source/rk-connector-options.png`. The primary mark is ink on paper with two balanced green brackets. See `source/rationale.md` for the decision.

- `logo/svg/`: outlined horizontal, stacked, icon, wordmark, and slogan lockups. The green edition is the primary full-color version. Ink and white versions have monochrome brackets. Mono-light and mono-dark are strict one-color artwork on approved grounds.
- `logo/png/`: matching exports at 512, 1024 and 2048 pixel widths.
- `favicon/`: multi-size ICO, 16/32 px PNGs and dark inverses, Apple touch icon, PWA and maskable icons, Safari silhouette, and 1024 px app icon.
- `social/`: platform-sized PNGs and matching SVG sources, including LinkedIn, X, Facebook, Instagram, YouTube, Product Hunt, GitHub, and Open Graph.
- `press/`: four-locale blurbs, A4 fact sheet, usage rules, and HTML email signature. Attach `logo/png/runkilo-logo-horizontal-ink-512w.png` with Content-ID `runkilo-logo` for the signature image.
- `brand/`: A4 landscape brand one-pager, palette and type specimens.
- `source/`: editable Python builder, fonts, concept comparison, and rationale.

Run `python3 source/build.py` with Pillow, CairoSVG, FontTools, Brotli, and ReportLab to regenerate the kit. On macOS with Homebrew Cairo, set `DYLD_LIBRARY_PATH=/opt/homebrew/lib` if needed. Every logo and social SVG has outlined text, so exported assets render without installed fonts. The live website generates Open Graph images per locale; coordinate any replacement with that implementation.
''',encoding='utf-8')

if __name__=='__main__':
    write_logo_pack();favicon();social();concept_sheet();palette_and_type();pdfs();copy_text()
    selected_direction_docs()
    print('Built',sum(1 for p in ROOT.rglob('*') if p.is_file()),'files in',ROOT)
