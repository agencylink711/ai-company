#!/usr/bin/env python3
"""Build the RunKilo investor master plan in English and German."""
from __future__ import annotations

from pathlib import Path
from math import ceil
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
KIT = ROOT / 'company/design/runkilo-media-kit'
OUT = ROOT / 'company/masterplan'
FONTS = KIT / 'source/fonts'
LOGO = KIT / 'logo/png/runkilo-logo-horizontal-green-1024w.png'
ICON = KIT / 'logo/png/runkilo-icon-green-512w.png'
INVERSE = KIT / 'logo/png/runkilo-icon-white-green-1024w.png'

for name, file in [('Fraunces','fraunces-500.ttf'), ('Geist','geist-400.ttf'),
                   ('Mono','geist-mono-400.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(FONTS/file)))

W,H = A4
M = 52
CW = W - 2*M
INK = HexColor('#14161A')
PAPER = HexColor('#FAF9F6')
GREEN = HexColor('#17604A')
STRONG = HexColor('#0F4A37')
TINT = HexColor('#EAF2EE')
HAIR = HexColor('#E8E4DD')
ZEBRA = HexColor('#F5F3EE')
MUTED = HexColor('#5B5F66')
WHITE = HexColor('#FFFFFF')

def tr(lang, en, de):
    return en if lang == 'en' else de

def line(c,x1,y1,x2,y2,color=HAIR,width=.8):
    c.setStrokeColor(color); c.setLineWidth(width); c.line(x1,y1,x2,y2)

def rect(c,x,y,w,h,fill=PAPER,stroke=None,r=0):
    c.setFillColor(fill); c.setStrokeColor(stroke or fill)
    if r: c.roundRect(x,y,w,h,r,fill=1,stroke=int(stroke is not None))
    else: c.rect(x,y,w,h,fill=1,stroke=int(stroke is not None))

def text(c,s,x,y,size=10,font='Geist',color=INK,align='left'):
    c.setFillColor(color); c.setFont(font,size)
    if align=='right': c.drawRightString(x,y,s)
    elif align=='center': c.drawCentredString(x,y,s)
    else: c.drawString(x,y,s)

def wrap(s,maxw,font,size):
    words=s.split(); lines=[]; buf=''
    for word in words:
        candidate=(buf+' '+word).strip()
        if buf and pdfmetrics.stringWidth(candidate,font,size)>maxw:
            lines.append(buf); buf=word
        else: buf=candidate
    if buf: lines.append(buf)
    return lines

def para(c,s,x,y,w,size=9.6,leading=14,font='Geist',color=INK,max_lines=None):
    lines=wrap(s,w,font,size)
    if max_lines is not None and len(lines)>max_lines:
        raise ValueError(f'Text overflow ({len(lines)}>{max_lines}): {s[:90]}')
    for part in lines:
        text(c,part,x,y,size,font,color); y-=leading
    return y

def label(c,s,x,y,color=GREEN,size=8):
    text(c,s.upper(),x,y,size,'Mono',color)

def page(c,lang,num,title,kicker=None,subtitle=None):
    rect(c,0,0,W,H,PAPER)
    c.drawImage(str(LOGO),M,H-77,width=120,height=27.89,mask='auto')
    text(c,tr(lang,'MASTER PLAN · CONFIDENTIAL','MASTERPLAN · VERTRAULICH'),W-M,H-61,7.6,'Mono',MUTED,'right')
    line(c,M,H-88,W-M,H-88)
    if kicker: label(c,kicker,M,H-113)
    text(c,title,M,H-148,24,'Fraunces')
    y=H-174
    if subtitle: y=para(c,subtitle,M,y,CW,10.3,15,color=MUTED)
    line(c,M,45,W-M,45)
    text(c,tr(lang,'RunKilo Master Plan · Confidential','RunKilo Masterplan · Vertraulich'),M,30,7.7,'Geist',MUTED)
    text(c,f'{num:02d}',W-M,30,8,'Mono',MUTED,'right')
    return min(y-17,H-200)

def section(c,s,x,y,w=CW):
    label(c,s,x,y); line(c,x,y-8,x+w,y-8); return y-25

def info_card(c,x,top,w,h,head,body,accent=False,head_size=12,body_size=9.1):
    rect(c,x,top-h,w,h,TINT if accent else WHITE,HAIR,6)
    text(c,head,x+12,top-24,head_size,'Fraunces',STRONG if accent else INK)
    para(c,body,x+12,top-44,w-24,body_size,12.6,color=INK)

def bullet_list(c,items,x,y,w,size=9.2,leading=13.8,gap=7):
    for item in items:
        rect(c,x,y-3,4,4,GREEN)
        y=para(c,item,x+12,y,w-12,size,leading)-gap
    return y

def table(c,headers,rows,x,top,widths,row_h=26,header_h=30,fonts=None,size=8.1):
    total=sum(widths); assert total<=CW+1
    rect(c,x,top-header_h,total,header_h,GREEN)
    xx=x
    for i,(h,w) in enumerate(zip(headers,widths)):
        text(c,h,xx+7,top-19,8,'Mono',WHITE)
        xx+=w
    y=top-header_h
    for ri,row in enumerate(rows):
        rect(c,x,y-row_h,total,row_h,ZEBRA if ri%2 else WHITE)
        xx=x
        for ci,(cell,w) in enumerate(zip(row,widths)):
            font=(fonts[ci] if fonts else 'Geist')
            lines=wrap(str(cell),w-13,font,size)
            if len(lines)>max(1,int((row_h-7)/10.2)):
                raise ValueError(f'Table cell overflow: {cell}')
            for li,part in enumerate(lines):
                text(c,part,xx+7,y-12-li*10.2,size,font)
            xx+=w
        line(c,x,y-row_h,x+total,y-row_h,HAIR,.5)
        y-=row_h
    return y

def stat(c,x,top,w,value,caption):
    rect(c,x,top-76,w,76,WHITE,HAIR,5)
    text(c,value,x+12,top-34,24,'Fraunces',INK)
    text(c,caption,x+12,top-56,8.2,'Geist',MUTED)

def note(c,s,y,lang):
    line(c,M,y+9,W-M,y+9,HAIR)
    para(c,s,M,y,CW,7.8,10.4,color=MUTED)

def cover(c,lang):
    rect(c,0,0,W,H,PAPER)
    c.drawImage(str(LOGO),M,H-112,width=197,height=45.8,mask='auto')
    line(c,M,H-139,W-M,H-139)
    label(c,tr(lang,'RUNKILO · CONFIDENTIAL','RUNKILO · VERTRAULICH'),M,H-193)
    title=tr(lang,'Master Plan','Masterplan')
    text(c,title,M,H-269,42,'Fraunces')
    text(c,'Zero to Hero',M,H-320,42,'Fraunces')
    text(c,tr(lang,'0 to 10,000 Paying Clients','0 bis 10.000 zahlende Kunden'),M,H-364,21,'Fraunces',GREEN)
    line(c,M,H-398,W-M,H-398)
    y=H-430
    for a,b in [
        ('Live product','Produkt live'),('Stripe billing live','Stripe-Abrechnung live'),
        ('13-agent operating plan','Betriebsplan mit 13 Agenten')]:
        y=para(c,tr(lang,a,b),M,y,CW,11,17)-8
    c.drawImage(str(ICON),W-M-155,H-568,width=145,height=145,mask='auto')
    rect(c,M,124,CW,114,WHITE,HAIR,6)
    label(c,tr(lang,'BOARD & INVESTOR EDITION','AUSGABE FÜR BEIRAT UND INVESTOREN'),M+17,210)
    para(c,tr(lang,'A visual operating plan from first proof to 10,000 paying clients. Targets and market estimates are source claims, not achieved results.',
        'Ein visueller Betriebsplan vom ersten Nachweis bis zu 10.000 zahlenden Kunden. Ziele und Marktschätzungen sind Angaben der Quelle, keine erzielten Ergebnisse.'),M+17,188,CW-34,9.4,14)
    text(c,tr(lang,'Version 1.1 · September 2026 · Confidential','Version 1.1 · September 2026 · Vertraulich'),M,74,8.5,'Geist',MUTED)
    text(c,'runkilo.com',W-M,74,8.5,'Mono',MUTED,'right')
    c.showPage()

def back(c,lang):
    rect(c,0,0,W,H,INK)
    c.drawImage(str(INVERSE),W/2-125,H/2-125,width=250,height=250,mask='auto')
    text(c,'runkilo.com',W/2,H/2-153,12,'Geist',PAPER,'center')
    c.showPage()

def page_numbers(c,lang):
    y=page(c,lang,2,tr(lang,'The number','Die Zielgröße'),
           tr(lang,'01 · EXECUTIVE SUMMARY','01 · ZUSAMMENFASSUNG'),
           tr(lang,'A compounding path, not a leap. These are projections at the source assumption of about €95 paid ARPU per month.',
              'Ein Wachstumspfad in Stufen. Dies sind Projektionen auf Basis der Quellannahme von rund 95 € monatlichem Umsatz je zahlendem Kunden.'))
    mrr=tr(lang,'~€950k','~950.000 €'); mrr_size=52 if lang=='en' else 43
    arr=tr(lang,'~€11.4M','~11,4 Mio. €'); arr_size=42 if lang=='en' else 38
    text(c,mrr,M,y-56,mrr_size,'Fraunces')
    text(c,'MRR',M+pdfmetrics.stringWidth(mrr,'Fraunces',mrr_size)+18,y-55,13,'Mono',GREEN)
    text(c,arr,M,y-124,arr_size,'Fraunces')
    text(c,'ARR',M+pdfmetrics.stringWidth(arr,'Fraunces',arr_size)+18,y-121,13,'Mono',GREEN)
    line(c,M,y-149,W-M,y-149)
    label(c,tr(lang,'PAYING CLIENTS','ZAHLENDE KUNDEN'),M,y-177)
    xs=[M+38,M+135,M+232,M+329,M+426]
    vals=['0','10','100','1,000','10,000'] if lang=='en' else ['0','10','100','1.000','10.000']
    for i,(x,v) in enumerate(zip(xs,vals)):
        top=y-236-(4-i)*25
        rect(c,x-30,top-48,80,48,TINT if i==4 else WHITE,HAIR,4)
        text(c,v,x+10,top-29,16 if i<4 else 13,'Fraunces',INK,'center')
        if i<4:
            line(c,x+50,top-23,xs[i+1]-31,top-23,GREEN,1.2)
            line(c,xs[i+1]-37,top-26,xs[i+1]-31,top-23,GREEN,1.2)
    note(c,tr(lang,'Source: masterplan.md v1.1. At 10,000 paying clients times ~€95/month; ~€950k MRR and ~€11.4M ARR are approximate future targets. Product and Stripe billing are live; the first real payment was pending at the source date.',
        'Quelle: masterplan.md v1.1. Bei 10.000 zahlenden Kunden mal rund 95 €/Monat ergeben sich ungefähr 950.000 € MRR und 11,4 Mio. € ARR als Zukunftsziele. Produkt und Stripe-Abrechnung sind live; die erste echte Zahlung stand zum Quelldatum noch aus.'),154,lang)
    c.showPage()

def page_product(c,lang):
    y=page(c,lang,3,tr(lang,'A company, not a chatbot','Ein Unternehmen, kein Chatbot'),
           tr(lang,'02 · PRODUCT','02 · PRODUKT'),
           tr(lang,'Five answers become a staffed AI organisation with schedules, tools and human control.',
              'Fünf Antworten werden zu einer besetzten KI-Organisation mit Zeitplänen, Werkzeugen und menschlicher Kontrolle.'))
    cards=[
      (tr(lang,'01 / INTERVIEW','01 / INTERVIEW'),tr(lang,'The founder answers five questions about the business. No workflow construction is required.','Der Gründer beantwortet fünf Fragen zum Unternehmen. Er muss keine Workflows bauen.')),
      (tr(lang,'02 / ORG CHART','02 / ORGANIGRAMM'),tr(lang,'RunKilo generates a board, managers, specialists and internal task routing.','RunKilo erzeugt Beirat, Führungskräfte, Fachkräfte und interne Aufgabenwege.')),
      (tr(lang,'03 / AGENTS AT WORK','03 / AGENTEN IM EINSATZ'),tr(lang,'Scheduled daily and weekly runs use connected tools. External actions require owner approval.','Geplante tägliche und wöchentliche Läufe nutzen verbundene Werkzeuge. Externe Aktionen brauchen die Freigabe des Inhabers.')),
    ]
    cardw=(CW-24)/3
    for i,(h,b) in enumerate(cards):
        x=M+i*(cardw+12); info_card(c,x,y,cardw,176,h,b,i==1,10.2,9)
        if i<2:
            ax=x+cardw+1; ay=y-92
            line(c,ax,ay,ax+10,ay,GREEN,1.2)
            line(c,ax+6,ay+3,ax+10,ay,GREEN,1.2)
            line(c,ax+6,ay-3,ax+10,ay,GREEN,1.2)
    y-=210
    y=section(c,tr(lang,'LIVE PRODUCT PROOF','PRODUKTNACHWEIS'),M,y)
    facts=[
      (tr(lang,'10','10'),tr(lang,'sector templates','Branchenvorlagen')),
      ('88',tr(lang,'skills in catalog','Fertigkeiten im Katalog')),
      ('4',tr(lang,'languages: EN / FR / ES / DE','Sprachen: EN / FR / ES / DE')),
    ]
    for i,(v,lbl) in enumerate(facts): stat(c,M+i*(CW/3+1),y,CW/3-9,v,lbl)
    y-=109
    y=bullet_list(c,[
        tr(lang,'Composio-powered connections include Gmail, Slack, Telegram and Notion; research tools are available.','Composio-Integrationen umfassen Gmail, Slack, Telegram und Notion; Recherchewerkzeuge sind verfügbar.'),
        tr(lang,'Scheduled agent runs use Inngest. Approval gates work in chat and by owner email.','Geplante Agentenläufe nutzen Inngest. Freigaben funktionieren im Chat und per E-Mail an den Inhaber.'),
        tr(lang,'Stripe billing is working. Pro €79/month, Scale €249/month and custom Concierge are live offers; first real payment was pending on 2026-09-22.','Stripe-Abrechnung funktioniert. Pro für 79 €/Monat, Scale für 249 €/Monat und individuelles Concierge sind live; die erste echte Zahlung stand am 22.09.2026 noch aus.'),
    ],M,y,CW)
    c.showPage()

AGENTS_EN=[
 ('AI CEO','Executive','weekly + daily','New: week 1'),
 ('Chief of Staff','Executive','daily','Daily briefing'),
 ('Compliance Officer','Legal','weekly','New: week 1'),
 ('Product Manager Copilot','Product','weekly','Roadmap + specs'),
 ('Full-Stack Developer','Engineering','as needed','Code work'),
 ('QA Engineer','Engineering','as needed','Release checks'),
 ('Growth Marketer','Growth','weekly','Content + SEO'),
 ('Sales Development Rep','Sales','daily','Lead research'),
 ('Deal Desk Assistant','Sales','weekly','Proposals'),
 ('Support Lead','Support','daily','Inbox triage'),
 ('Customer Success Lead','Support','weekly','New: week 1'),
 ('Docs & Release Notes','Support','weekly','Docs + changelog'),
 ('Runway Analyst','Finance','monthly','MRR + runway'),
]
AGENTS_DE=[
 ('KI-CEO','Leitung','wöchentl. + tägl.','Neu: Woche 1'),
 ('Stabschef','Leitung','täglich','Tagesbriefing'),
 ('Compliance-Beauftragter','Recht','wöchentlich','Neu: Woche 1'),
 ('Produktmanager-Copilot','Produkt','wöchentlich','Roadmap + Konzepte'),
 ('Full-Stack-Entwickler','Technik','nach Bedarf','Codearbeit'),
 ('QA-Ingenieur','Technik','nach Bedarf','Releaseprüfung'),
 ('Growth-Marketer','Wachstum','wöchentlich','Inhalte + SEO'),
 ('Sales Development Rep','Vertrieb','täglich','Lead-Recherche'),
 ('Deal-Desk-Assistent','Vertrieb','wöchentlich','Angebote'),
 ('Support-Leitung','Support','täglich','Posteingang'),
 ('Customer-Success-Leitung','Support','wöchentlich','Neu: Woche 1'),
 ('Doku & Release Notes','Support','wöchentlich','Doku + Changelog'),
 ('Runway-Analyst','Finanzen','monatlich','MRR + Liquidität'),
]

def page_org(c,lang):
    y=page(c,lang,4,tr(lang,'Governance that keeps humans in control','Steuerung mit menschlicher Kontrolle'),
           tr(lang,'03 · ORGANISATION','03 · ORGANISATION'),
           tr(lang,'The assistant sits above the AI CEO. External commitments and customer money remain under human approval.',
              'Der Assistent steht über dem KI-CEO. Externe Zusagen und Kundengelder bleiben unter menschlicher Freigabe.'))
    # Board to assistant to CEO: one visible command chain.
    cx=W/2
    rect(c,cx-150,y-56,300,50,GREEN,None,5)
    text(c,tr(lang,'PETER / HUMAN BOARD','PETER / MENSCHLICHER BEIRAT'),cx,y-36,11,'Mono',WHITE,'center')
    line(c,cx,y-56,cx,y-77,GREEN,1.2)
    rect(c,cx-150,y-127,300,49,TINT,HAIR,5)
    text(c,tr(lang,'ASSISTANT TO THE BOARD','ASSISTENT DES BEIRATS'),cx,y-107,10.3,'Mono',INK,'center')
    line(c,cx,y-127,cx,y-149,GREEN,1.2)
    rect(c,cx-150,y-198,300,49,WHITE,HAIR,5)
    text(c,tr(lang,'AI CEO · NEW, WEEK 1','KI-CEO · NEU, WOCHE 1'),cx,y-178,10.3,'Mono',INK,'center')
    line(c,cx,y-198,cx,y-216,HAIR,1)
    line(c,M+24,y-216,W-M-24,y-216,HAIR,1)
    cols=[
      (tr(lang,'EXECUTIVE','LEITUNG'),[tr(lang,'Chief of Staff','Stabschef')]),
      (tr(lang,'PRODUCT + ENG','PRODUKT + TECHNIK'),[tr(lang,'Product Manager','Produktmanager'),tr(lang,'Full-Stack Dev','Full-Stack-Entw.'),tr(lang,'QA Engineer','QA-Ingenieur')]),
      (tr(lang,'GROWTH','WACHSTUM'),[tr(lang,'Growth Marketer','Growth-Marketer')]),
      (tr(lang,'SALES','VERTRIEB'),[tr(lang,'Sales Dev Rep','Sales Dev Rep'),tr(lang,'Deal Desk','Deal Desk')]),
      (tr(lang,'SUPPORT + OPS','SUPPORT + OPS'),[tr(lang,'Support Lead','Support-Leitung'),tr(lang,'Customer Success*','Customer Success*'),tr(lang,'Docs + Notes','Doku + Notes')]),
    ]
    cw=(CW-28)/5
    top=y-238
    for i,(head,names) in enumerate(cols):
        x=M+i*(cw+7)
        line(c,x+cw/2,y-216,x+cw/2,top,HAIR,1)
        rect(c,x,top-165,cw,165,WHITE,HAIR,5)
        label(c,head,x+7,top-21,STRONG,6.3)
        for j,name in enumerate(names):
            yy=top-45-j*32
            line(c,x+7,yy-7,x+cw-7,yy-7,HAIR,.5)
            lines=wrap(name,cw-12,'Geist',7.65)
            for li,part in enumerate(lines): text(c,part,x+7,yy-li*9.3,7.65)
    base=top-187
    for i,(h,b) in enumerate([
        (tr(lang,'FINANCE','FINANZEN'),tr(lang,'Runway Analyst','Runway-Analyst')),
        (tr(lang,'LEGAL + COMPLIANCE','RECHT + COMPLIANCE'),tr(lang,'Compliance Officer*','Compliance-Beauftragter*'))]):
        x=M+i*(CW/2+4)
        rect(c,x,base-59,CW/2-4,59,TINT,HAIR,5)
        label(c,h,x+10,base-20,STRONG,7.6)
        text(c,b,x+10,base-41,9,'Geist')
    note(c,tr(lang,'* Customer Success Lead and Compliance Officer are new week-one hires, as is the AI CEO. The Assistant to the Board is outside the 13-agent count. All external actions require Peter’s approval.',
       '* Customer-Success-Leitung und Compliance-Beauftragter sind ebenso wie der KI-CEO Neueinstellungen für Woche 1. Der Assistent des Beirats zählt nicht zu den 13 Agenten. Alle externen Aktionen brauchen Peters Freigabe.'),base-78,lang)
    c.showPage()

def page_workforce(c,lang):
    y=page(c,lang,5,tr(lang,'The 13-agent workforce','Das Team aus 13 Agenten'),
           tr(lang,'04 · OPERATING MODEL','04 · BETRIEBSMODELL'),
           tr(lang,'Roles, cadence and approval rights make the company auditable, not autonomous without limits.',
              'Rollen, Rhythmen und Freigaben machen das Unternehmen nachvollziehbar und begrenzen Autonomie.'))
    rows=AGENTS_EN if lang=='en' else AGENTS_DE
    rows=[(str(i+1),*r) for i,r in enumerate(rows)]
    y=table(c,['#',tr(lang,'AGENT','AGENT'),tr(lang,'DEPT','BEREICH'),tr(lang,'CADENCE','RHYTHMUS'),tr(lang,'NOTES','HINWEIS')],rows,M,y,[24,157,86,111,113],row_h=28,header_h=27,size=7.45)
    y-=19
    label(c,tr(lang,'DECISION RIGHTS','ENTSCHEIDUNGSRECHTE'),M,y); y-=20
    y=bullet_list(c,[
      tr(lang,'Peter decides strategy, pricing, spend, legal commitments, hiring and any customer-money or data action.','Peter entscheidet über Strategie, Preise, Ausgaben, rechtliche Zusagen, Einstellungen sowie Aktionen mit Kundengeldern oder -daten.'),
      tr(lang,'The Board Assistant prepares decisions and audits outputs; the AI CEO coordinates departments and drafts the weekly report. Agents produce drafts and analysis.','Der Beiratsassistent bereitet Entscheidungen vor und prüft Ergebnisse; der KI-CEO koordiniert Bereiche und erstellt den Wochenbericht. Agenten liefern Entwürfe und Analysen.'),
    ],M,y,CW,size=8.2,leading=11,gap=4)
    note(c,tr(lang,'Source claim: the organisation costs approximately €79-249/month in RunKilo product pricing. Planned hires beyond the 13: Partnerships and Social Media in Phase 2; Data Analyst and Recruiter in Phase 3.',
      'Quellangabe: Die Organisation kostet nach RunKilo-Produktpreisen ungefähr 79-249 €/Monat. Weitere geplante Rollen: Partnerships und Social Media in Phase 2; Datenanalyst und Recruiter in Phase 3.'),y-6,lang)
    c.showPage()

def page_market(c,lang):
    y=page(c,lang,6,tr(lang,'A vast SMB market','Ein großer KMU-Markt'),
           tr(lang,'05 · MARKET','05 · MARKT'),
           tr(lang,'Source estimates indicate demand. They are not independently verified in this edition.',
              'Die Schätzungen der Quelle deuten auf Nachfrage. In dieser Ausgabe wurden sie nicht unabhängig geprüft.'))
    stat(c,M,y,233,'400M+',tr(lang,'SMBs worldwide · source claim','KMU weltweit · Quellangabe'))
    stat(c,M+248,y,243,tr(lang,'~$10B','~10 Mrd. $'),tr(lang,'agentic workspace · 2025 estimate','Agenten-Arbeitsmarkt · Schätzung 2025'))
    y-=108
    label(c,tr(lang,'SEGMENT TRAJECTORY','SEGMENTENTWICKLUNG'),M,y)
    line(c,M+28,y-120,W-M-20,y-120,HAIR)
    x0=M+53; x1=W-M-64
    rect(c,x0,y-119,118,46,TINT,None,4)
    rect(c,x1-122,y-119,122,102,TINT,None,4)
    text(c,tr(lang,'~$10B','~10 Mrd. $'),x0+59,y-101,21 if lang=='en' else 15,'Fraunces',INK,'center')
    text(c,tr(lang,'$50B+','50+ Mrd. $'),x1-61,y-57,22 if lang=='en' else 15,'Fraunces',INK,'center')
    text(c,'2025',x0+59,y-141,8,'Mono',MUTED,'center')
    text(c,'2030',x1-61,y-141,8,'Mono',MUTED,'center')
    line(c,x0+118,y-94,x1-122,y-40,GREEN,2)
    y-=191
    y=section(c,tr(lang,'WHY GERMANY FIRST','WARUM ZUERST DEUTSCHLAND'),M,y)
    y=bullet_list(c,[
      tr(lang,'German product already ships. GDPR-aware positioning, EU processing, Stripe VAT invoices and local legal pages support trust.','Das deutsche Produkt ist bereits verfügbar. DSGVO-orientierte Positionierung, EU-Verarbeitung, Stripe-Rechnungen mit Umsatzsteuer und lokale Rechtstexte fördern Vertrauen.'),
      tr(lang,'Founder-led German demos target quality-conscious owner-operated businesses. International EN/FR/ES/DE self-serve growth runs in parallel.','Gründergeführte Demos auf Deutsch richten sich an qualitätsbewusste inhabergeführte Betriebe. Internationales Self-Service-Wachstum in EN/FR/ES/DE läuft parallel.'),
      tr(lang,'The source argues that enterprise agent suites are too heavy for many small businesses and that English-first rivals have limited German localisation.','Die Quelle argumentiert, dass Agenten-Suiten für Konzerne für viele Kleinbetriebe zu aufwendig sind und englisch geprägte Konkurrenten wenig deutsche Lokalisierung bieten.'),
    ],M,y,CW)
    note(c,tr(lang,'Market figures and competitor observations are assertions in masterplan.md v1.1; use them as hypotheses for investor diligence, not third-party-verified facts.',
      'Marktzahlen und Wettbewerbsbeobachtungen sind Angaben in masterplan.md v1.1; sie sind Hypothesen für die Prüfung durch Investoren, keine unabhängig bestätigten Fakten.'),y-12,lang)
    c.showPage()

COMP_EN=[
 ('Sintra','AI helpers; $48.50-97/mo','Claims 50k+ users; social/affiliate engine','Personas, limited tools/approvals'),
 ('Artisan','AI BDR; reported ~$1.5-3k/mo','Focused SDR; reported $10M+ ARR','Single use case; high price'),
 ('11x','AI SDR; enterprise custom','Reported $50M+ raised; fast ARR','2025 churn/product concerns'),
 ('Relevance AI','Build-your-own workforce; custom','Reported $24M+ Series B','Onboarding burden for SMBs'),
 ('Lindy','AI employees; $29.99-199.99/mo','YC, templates/playbooks','No org-chart proposition'),
 ('Incumbents','Agentforce / Copilot / Zapier','Distribution through suites','Heavy setup / high floor'),
]
COMP_DE=[
 ('Sintra','KI-Helfer; 48,50-97 $/Monat','Behauptet 50k+ Nutzer; Social/Affiliate','Personas, wenig Tools/Freigaben'),
 ('Artisan','KI-BDR; berichtet ~1,5-3k $/Monat','SDR-Fokus; berichtet 10 Mio. $+ ARR','Ein Anwendungsfall; teuer'),
 ('11x','KI-SDR; Enterprise-Preis','Berichtet 50 Mio. $+ Kapital; schnelles ARR','2025: Churn-/Produktbedenken'),
 ('Relevance AI','Eigene Belegschaft bauen; individuell','Berichtet 24 Mio. $+ Series B','Hoher Einführungsaufwand für KMU'),
 ('Lindy','KI-Mitarbeiter; 29,99-199,99 $/Monat','YC, Vorlagen/Playbooks','Kein Organigramm-Versprechen'),
 ('Konzerne','Agentforce / Copilot / Zapier','Vertrieb über bestehende Suiten','Viel Einrichtung / hohe Hürde'),
]

def page_competitors(c,lang):
    y=page(c,lang,7,tr(lang,'Where RunKilo fits','Wo RunKilo steht'),
           tr(lang,'06 · COMPETITORS','06 · WETTBEWERB'),
           tr(lang,'The comparison is the source document’s assessment, including its reported figures and caveats.',
              'Der Vergleich folgt der Einschätzung der Quelle, einschließlich berichteter Zahlen und Vorbehalte.'))
    rows=COMP_EN if lang=='en' else COMP_DE
    # Taller rows keep all four dimensions legible.
    y=table(c,[tr(lang,'COMPANY','ANBIETER'),tr(lang,'OFFER / PRICE','ANGEBOT / PREIS'),tr(lang,'TRACTION','ERFOLG'),tr(lang,'OPENING','CHANCE')],rows,M,y,[78,142,137,134],row_h=54,header_h=29,size=7.7)
    y-=18
    y=section(c,tr(lang,'OUR WEDGE','UNSER EINSTIEG'),M,y)
    cardw=(CW-12)/2
    info_card(c,M,y,cardw,95,tr(lang,'10-minute setup','Einrichtung in 10 Minuten'),
        tr(lang,'Five-question interview creates a working organisation.','Fünf Fragen erzeugen eine einsatzfähige Organisation.'),True,11,8.8)
    info_card(c,M+cardw+12,y,cardw,95,tr(lang,'Human control','Menschliche Kontrolle'),
        tr(lang,'Real tools, scheduled work and approval gates.','Echte Tools, geplante Arbeit und Freigaben.'),False,11,8.8)
    note(c,tr(lang,'Reported competitor figures are unverified source claims. Product differences reflect the source’s positioning, not an independent feature audit.',
       'Berichtete Wettbewerbszahlen sind ungeprüfte Quellangaben. Produktunterschiede spiegeln die Positionierung der Quelle wider, keine unabhängige Funktionsprüfung.'),y-111,lang)
    c.showPage()

def page_icp(c,lang):
    y=page(c,lang,8,tr(lang,'A complete AI company in 10 minutes','Ein komplettes KI-Unternehmen in 10 Minuten'),
           tr(lang,'07 · POSITIONING & ICP','07 · POSITIONIERUNG & ZIELKUNDEN'))
    rect(c,M,y-112,CW,112,INK,None,6)
    quote=tr(lang,'Hire a complete AI company in 10 minutes.',
             'Stellen Sie in 10 Minuten ein komplettes KI-Unternehmen ein.')
    yy=y-45
    for line_ in wrap(quote,CW-40,'Fraunces',21):
        text(c,line_,M+20,yy,21,'Fraunces',PAPER); yy-=28
    y-=143
    y=section(c,tr(lang,'FIRST THREE NICHES','DIE ERSTEN DREI NISCHEN'),M,y)
    niches=[
      (tr(lang,'Agencies','Agenturen'),tr(lang,'1-10 people; client reports, outreach and project follow-up.','1-10 Personen; Kundenberichte, Akquise und Projekt-Nachverfolgung.')),
      (tr(lang,'E-commerce','E-Commerce'),tr(lang,'Shopify/Amazon sellers; support drafts, listings and promotions.','Shopify-/Amazon-Händler; Support-Entwürfe, Angebote und Aktionen.')),
      (tr(lang,'Consultants','Berater'),tr(lang,'Coaches and real-estate/insurance/tax-adjacent agents; research and admin.','Coaches und Vermittler aus Immobilien, Versicherung und Steuernähe; Recherche und Verwaltung.')),
    ]
    cw=(CW-20)/3
    for i,(h,b) in enumerate(niches): info_card(c,M+i*(cw+10),y,cw,150,h,b,i==0,13,8.8)
    y-=181
    y=section(c,tr(lang,'TWO MOTIONS','ZWEI VERTRIEBSWEGE'),M,y)
    info_card(c,M,y,(CW-12)/2,105,tr(lang,'Local, Germany','Lokal, Deutschland'),
        tr(lang,'Founder-led German demos for owner-operated service firms.','Gründergeführte Demos auf Deutsch für inhabergeführte Dienstleister.'),True,12,9)
    info_card(c,M+(CW+12)/2,y,(CW-12)/2,105,tr(lang,'Parallel, international','Parallel, international'),
        tr(lang,'English-speaking founders and solopreneurs; content-led self-service.','Englischsprachige Gründer und Soloselbstständige; Inhalte und Self-Service.'),False,12,9)
    note(c,tr(lang,'Not for now: enterprise procurement, heavily regulated fields before audit features, or buyers requiring day-one guaranteed SLAs.',
       'Derzeit kein Ziel: Konzernbeschaffung, stark regulierte Branchen vor Auditfunktionen oder Kunden mit garantierten SLAs ab Tag eins.'),y-128,lang)
    c.showPage()

def page_model(c,lang):
    y=page(c,lang,9,tr(lang,'Pricing and unit economics','Preise und Stückökonomie'),
           tr(lang,'08 · BUSINESS MODEL','08 · GESCHÄFTSMODELL'),
           tr(lang,'Usage limits and assumptions are taken from the source and must be revisited monthly.',
              'Nutzungslimits und Annahmen stammen aus der Quelle und sollen monatlich überprüft werden.'))
    plans=[
      ('Starter','€0',tr(lang,'1 org · 5 agents · 3 agent + 200 usage credits','1 Org · 5 Agenten · 3 Agenten- + 200 Nutzungspunkte')),
      ('Pro','€79/mo' if lang=='en' else '79 €/Mon.',tr(lang,'Unlimited orgs/agents · 25 agent + 2,500 usage credits','Unbegrenzte Orgs/Agenten · 25 Agenten- + 2.500 Nutzungspunkte')),
      ('Scale','€249/mo' if lang=='en' else '249 €/Mon.',tr(lang,'75 agent + 10,000 usage credits · priority support','75 Agenten- + 10.000 Nutzungspunkte · Prioritäts-Support')),
      ('Concierge',tr(lang,'from €990/mo','ab 990 €/Mon.'),tr(lang,'Done-for-you setup and management; sales-led','Einrichtung und Betrieb als Service; Vertriebsmodell')),
    ]
    cw=(CW-12)/2
    for i,(h,p,b) in enumerate(plans):
        x=M+(i%2)*(cw+12); top=y-(i//2)*115
        rect(c,x,top-104,cw,104,TINT if i==1 else WHITE,HAIR,5)
        text(c,h,x+12,top-24,13,'Fraunces')
        text(c,p,x+cw-12,top-24,10,'Mono',STRONG,'right')
        para(c,b,x+12,top-47,cw-24,8.8,12)
    y-=253
    rows=[
      (tr(lang,'Paid ARPU','Umsatz je zahlendem Kunden'),tr(lang,'~€95/mo','~95 €/Mon.'),tr(lang,'Pro-heavy mix','Pro-lastiger Mix')),
      (tr(lang,'Free to paid','Gratis zu Bezahlt'),'5-8%',tr(lang,'of activated orgs','aktivierter Orgs')),
      (tr(lang,'Monthly churn','Monatliche Abwanderung'),'<5%',tr(lang,'target; source range 3-7%','Ziel; Quellenband 3-7%')),
      ('LTV',tr(lang,'~€1,900','~1.900 €'),tr(lang,'20 months at €95, 5% churn','20 Monate zu 95 € bei 5% Churn')),
      ('CAC P1-2',tr(lang,'€0-100','0-100 €'),tr(lang,'founder-led','gründergeführt')),
      ('CAC P3+',tr(lang,'€150-400','150-400 €'),tr(lang,'paid channels','bezahlte Kanäle')),
      (tr(lang,'Gross margin','Bruttomarge'),'~80-85%',tr(lang,'target; recheck token costs','Ziel; Tokenkosten prüfen')),
    ]
    y=table(c,[tr(lang,'METRIC','KENNZAHL'),tr(lang,'ASSUMPTION','ANNAHME'),tr(lang,'BASIS','GRUNDLAGE')],rows,M,y,[159,101,231],row_h=28,header_h=28,size=8)
    c.showPage()

def page_rhythm(c,lang):
    y=page(c,lang,10,tr(lang,'RunKilo runs on RunKilo','RunKilo läuft auf RunKilo'),
           tr(lang,'09 · OPERATING RHYTHM & GTM','09 · BETRIEBSRHYTHMUS & VERTRIEB'),
           tr(lang,'The product is the operating layer and the demonstration. Peter approves every external action.',
              'Das Produkt ist Betriebssystem und Demonstration. Peter genehmigt jede externe Aktion.'))
    groups=[
      (tr(lang,'DAILY','TÄGLICH'),tr(lang,'Chief of Staff briefing; SDR researches leads and drafts outreach. Before the Phase 0 gate passes, drafts are stored, never sent.','Stabschef-Briefing; SDR recherchiert Leads und entwirft Ansprache. Vor Freigabe von Phase 0 bleiben Entwürfe gespeichert und werden nicht versendet.')),
      (tr(lang,'WEEKLY','WÖCHENTLICH'),tr(lang,'Growth produces content; Deal Desk drafts proposals; PM triages feedback; Dev/QA work on fixes; Compliance reviews claims. On Monday, CEO drafts the board report, Assistant reviews it.','Growth produziert Inhalte; Deal Desk entwirft Angebote; PM sortiert Feedback; Dev/QA bearbeiten Fehler; Compliance prüft Aussagen. Montags erstellt der CEO den Beiratsbericht, der Assistent prüft ihn.')),
      (tr(lang,'MONTHLY','MONATLICH'),tr(lang,'Runway Analyst reports MRR, costs and runway; board reviews milestones and the plan.','Der Runway-Analyst berichtet MRR, Kosten und Liquidität; der Beirat prüft Meilensteine und Plan.')),
    ]
    for i,(h,b) in enumerate(groups):
        info_card(c,M,y-i*125,CW,111,h,b,i==1,12,9.1)
    y-=407
    y=section(c,tr(lang,'GO-TO-MARKET AFTER THE GATE','MARKTEINTRITT NACH DER FREIGABE'),M,y)
    info_card(c,M,y,(CW-12)/2,110,tr(lang,'Germany','Deutschland'),
      tr(lang,'LinkedIn/XING, SMB communities, IHK events and local partners; founder demos in German.','LinkedIn/XING, KMU-Netzwerke, IHK-Veranstaltungen und lokale Partner; Gründer-Demos auf Deutsch.'),True,12,8.9)
    info_card(c,M+(CW+12)/2,y,(CW-12)/2,110,tr(lang,'International','International'),
      tr(lang,'SEO/AEO, video demos, public building, Product Hunt, affiliates and agent-supported outbound.','SEO/AEO, Video-Demos, öffentliche Produktarbeit, Product Hunt, Affiliates und agentengestützte Ansprache.'),False,12,8.9)
    c.showPage()

def phase_band(c,lang,x,top,w,n,title,period,accent=False):
    rect(c,x,top-65,w,65,TINT if accent else WHITE,HAIR,5)
    text(c,n,x+11,top-31,20,'Fraunces',GREEN)
    text(c,title,x+48,top-24,11,'Fraunces')
    text(c,period,x+48,top-46,8.2,'Mono',MUTED)

def page_phase0(c,lang):
    y=page(c,lang,11,tr(lang,'Phase 0: credibility before outreach','Phase 0: Glaubwürdigkeit vor Ansprache'),
           tr(lang,'10 · THE CREDIBILITY GATE','10 · DIE GLAUBWÜRDIGKEITSHÜRDE'),
           tr(lang,'Weeks 1-5, Sep-Oct 2026. Zero outreach until every gate criterion passes.',
              'Wochen 1-5, Sep-Okt 2026. Keine Ansprache, bis alle Kriterien erfüllt sind.'))
    phase_band(c,lang,M,y,CW,'0',tr(lang,'Credibility + dogfooding','Glaubwürdigkeit + Praxistest'),tr(lang,'Weeks 1-5 · 0 clients','Wochen 1-5 · 0 Kunden'),True)
    y-=91
    blocks=[
      (tr(lang,'PUBLIC SURFACES','ÖFFENTLICHE PRÄSENZ'),tr(lang,'LinkedIn company and founder profiles, X, GitHub and Product Hunt are branded and complete; contact, website and Impressum work. Publish credible posts for 2-3 weeks. Activate hello@runkilo.com first.','LinkedIn-Unternehmens- und Gründerprofil, X, GitHub und Product Hunt sind gebrandet und vollständig; Kontakt, Website und Impressum funktionieren. 2-3 Wochen glaubwürdige Beiträge veröffentlichen. Zuerst hello@runkilo.com aktivieren.')),
      (tr(lang,'TWO LIVE TESTBEDS','ZWEI PRAXISTESTS'),tr(lang,'Run /runkilo daily and Kugelpuls as a second operating testbed. Exercise scheduled runs, Telegram and email/chat approvals, tool execution, billing and multi-agent workflows. Log and fix failures.','/runkilo täglich sowie Kugelpuls als zweiten Betriebstest nutzen. Geplante Läufe, Telegram- und E-Mail/Chat-Freigaben, Toolausführung, Abrechnung und Multi-Agenten-Abläufe prüfen. Fehler dokumentieren und beheben.')),
      (tr(lang,'SALES PREPARATION','VERTRIEBSVORBEREITUNG'),tr(lang,'Choose the three niches, source a lead list and publish a three-minute demo video plus one-page DE/EN assets. No sends yet.','Drei Nischen festlegen, Leadliste recherchieren und ein dreiminütiges Demo-Video sowie DE/EN-Einseiter veröffentlichen. Noch nichts versenden.')),
    ]
    for i,(h,b) in enumerate(blocks): info_card(c,M,y-i*116,CW,103,h,b,i==0,11,8.9)
    y-=368
    rect(c,M,y-106,CW,106,INK,None,5)
    label(c,tr(lang,'GATE TO PHASE 1','FREIGABE FÜR PHASE 1'),M+14,y-25,PAPER)
    gate=tr(lang,'Inbox live; 4+ profiles complete and active for 2+ weeks; both orgs running 2+ weeks with end-to-end approvals; top feedback shipped; demo assets published.',
            'Posteingang live; 4+ Profile vollständig und 2+ Wochen aktiv; beide Orgs laufen 2+ Wochen mit durchgängigen Freigaben; wichtigste Fehler behoben; Demo-Material veröffentlicht.')
    para(c,gate,M+14,y-49,CW-28,9.5,13.8,color=PAPER)
    c.showPage()

def page_phase12(c,lang):
    y=page(c,lang,12,tr(lang,'From 10 to 100 paying clients','Von 10 auf 100 zahlende Kunden'),
           tr(lang,'11 · PHASES 1 + 2','11 · PHASEN 1 + 2'),
           tr(lang,'Each phase has a distinct motion and measurable exit criteria.',
              'Jede Phase hat einen eigenen Vertriebsweg und messbare Abschlusskriterien.'))
    phase_band(c,lang,M,y,CW,'1',tr(lang,'First 10 paying','Die ersten 10 Zahlenden'),tr(lang,'Weeks 6-16 · Q4 2026','Wochen 6-16 · Q4 2026'),True)
    y-=84
    y=bullet_list(c,[
      tr(lang,'Founder-led direct sales: 10-15 personalised LinkedIn/email outreaches per day after the gate; SDR drafts. Offer first ten Pro at 50% (€39) or 90 days free for weekly feedback and case-study commitment.','Gründergeführter Vertrieb: Nach der Freigabe täglich 10-15 persönliche LinkedIn-/E-Mail-Ansprachen; der SDR entwirft. Erste zehn erhalten Pro zu 50% (39 €) oder 90 Tage gratis gegen wöchentliches Feedback und Fallstudien-Zusage.'),
      tr(lang,'Guide each onboarding, measure hours saved in week one, attend 2-3 local events and ship fixes weekly.','Jedes Onboarding begleiten, Zeitersparnis in Woche eins messen, 2-3 lokale Veranstaltungen besuchen und wöchentlich Korrekturen liefern.'),
      tr(lang,'Exit: 10 paying, 3 publishable stories with hours saved, zero cohort churn, CAC about €0, reply rate >8%, call rate >20%.','Abschluss: 10 Zahlende, 3 veröffentlichbare Fallstudien mit Stundenersparnis, kein Churn in der Kohorte, CAC etwa 0 €, Antwortquote >8%, Gesprächsquote >20%.'),
    ],M,y,CW,8.9,12.5,6)
    y-=18
    phase_band(c,lang,M,y,CW,'2',tr(lang,'First 100 paying','Die ersten 100 Zahlenden'),tr(lang,'Q1-Q2 2027','Q1-Q2 2027'))
    y-=84
    y=bullet_list(c,[
      tr(lang,'Case studies lead. Growth produces two SEO/AEO articles/week, five LinkedIn posts/week and one YouTube demo/week; launch on Product Hunt. Add 20-30% affiliate revenue share and a give-one/get-one-month referral loop.','Fallstudien führen. Growth liefert zwei SEO/AEO-Artikel, fünf LinkedIn-Beiträge und eine YouTube-Demo pro Woche; Start auf Product Hunt. Affiliate-Anteil 20-30% und Empfehlungsmodell mit je einem Gratismonat.'),
      tr(lang,'Concierge from €990/month serves German SMEs. Test €500-1k/month LinkedIn ads only after organic CAC data exists.','Concierge ab 990 €/Monat für deutsche KMU. LinkedIn-Anzeigen für 500-1.000 €/Monat erst testen, wenn organische CAC-Daten vorliegen.'),
      tr(lang,'Exit: 100 paying (~€8-10k MRR), CAC <€100, churn <6%, NPS >40 and 2+ repeatable channels.','Abschluss: 100 Zahlende (etwa 8.000-10.000 € MRR), CAC <100 €, Churn <6%, NPS >40 und 2+ wiederholbare Kanäle.'),
    ],M,y,CW,8.9,12.5,6)
    c.showPage()

def page_phase34(c,lang):
    y=page(c,lang,13,tr(lang,'From 1,000 to 10,000','Von 1.000 auf 10.000'),
           tr(lang,'12 · PHASES 3 + 4','12 · PHASEN 3 + 4'),
           tr(lang,'Paid growth is gated by payback, retention and real usage accounting.',
              'Bezahltes Wachstum hängt von Amortisation, Bindung und echter Nutzungsabrechnung ab.'))
    phase_band(c,lang,M,y,CW,'3',tr(lang,'First 1,000 paying','Die ersten 1.000 Zahlenden'),tr(lang,'H2 2027-mid 2028','H2 2027-Mitte 2028'),True)
    y-=84
    y=bullet_list(c,[
      tr(lang,'Scale LinkedIn/Meta/Google across EN, DE, ES, FR after monthly CAC/LTV reviews. Free-tier credit walls drive product-led upgrades; launch a shareable template marketplace.','LinkedIn/Meta/Google in EN, DE, ES, FR nach monatlicher CAC/LTV-Prüfung ausbauen. Kreditgrenzen im Gratis-Tarif fördern Upgrades; teilbaren Vorlagenmarkt starten.'),
      tr(lang,'Ship real usage-credit debit before scale. Add reseller agencies and accountant referrals. Grow Concierge to 20-50 accounts.','Echte Abbuchung von Nutzungspunkten vor dem Wachstum liefern. Agenturen als Wiederverkäufer und Steuerberater-Empfehlungen ergänzen. Concierge auf 20-50 Kunden ausbauen.'),
      tr(lang,'Exit: 1,000 paying (~€95k MRR), >75% gross margin, <5% churn, paid CAC payback <6 months, two active international markets.','Abschluss: 1.000 Zahlende (etwa 95.000 € MRR), >75% Bruttomarge, <5% Churn, Amortisation bezahlter CAC <6 Monate, zwei aktive internationale Märkte.'),
    ],M,y,CW,8.9,12.5,6)
    y-=18
    phase_band(c,lang,M,y,CW,'4',tr(lang,'10,000 paying','10.000 Zahlende'),tr(lang,'2028-2030','2028-2030'))
    y-=84
    y=bullet_list(c,[
      tr(lang,'Deepen localisation and payments; add regional proof and paid industry templates. Introduce a mid-market tier with SSO, audit logs and compliance; Concierge deals can reach €2,900+.','Lokalisierung und Zahlungen vertiefen; regionale Nachweise und kostenpflichtige Branchenvorlagen ergänzen. Mittelstandsangebot mit SSO, Audit-Logs und Compliance; Concierge-Verträge ab 2.900 €.'),
      tr(lang,'Add a human team behind the AI operating layer. At ~€1M MRR decide between growth capital and founder profitability using real numbers.','Ein menschliches Team hinter der KI-Betriebsebene aufbauen. Bei etwa 1 Mio. € MRR anhand realer Zahlen zwischen Wachstumskapital und Gründerprofitabilität entscheiden.'),
      tr(lang,'Target: 10,000 paying, ~€950k MRR / ~€11.4M ARR, category leadership in DACH and majority international revenue.','Ziel: 10.000 Zahlende, etwa 950.000 € MRR / 11,4 Mio. € ARR, Kategorie-Führung in DACH und mehrheitlich internationaler Umsatz.'),
    ],M,y,CW,8.9,12.5,6)
    c.showPage()

MILE_EN=[
 ('M0 Foundation','Oct 2026','0','€0','Founder + agents'),
 ('M1 First 10','Dec 2026','10','~€500-1k','Founder + agents'),
 ('M2 First 100','Jun 2027','100','~€10k','+1 part-time human'),
 ('M3 First 1,000','Mid 2028','1,000','~€95k','4-6 humans'),
 ('M4 10,000','2029-2030','10,000','~€950k','15-25 humans'),
]
MILE_DE=[
 ('M0 Fundament','Okt 2026','0','0 €','Gründer + Agenten'),
 ('M1 Erste 10','Dez 2026','10','~500-1.000 €','Gründer + Agenten'),
 ('M2 Erste 100','Jun 2027','100','~10.000 €','+1 Teilzeitkraft'),
 ('M3 Erste 1.000','Mitte 2028','1.000','~95.000 €','4-6 Personen'),
 ('M4 10.000','2029-2030','10.000','~950.000 €','15-25 Personen'),
]

def page_milestones(c,lang):
    y=page(c,lang,14,tr(lang,'Milestones at a glance','Meilensteine im Überblick'),
           tr(lang,'13 · TRACKING THE PATH','13 · FORTSCHRITT MESSEN'),
           tr(lang,'Targets from the source, not historical performance.',
              'Zielwerte aus der Quelle, keine historischen Ergebnisse.'))
    rows=MILE_EN if lang=='en' else MILE_DE
    y=table(c,[tr(lang,'MILESTONE','MEILENSTEIN'),tr(lang,'TARGET','TERMIN'),tr(lang,'CLIENTS','KUNDEN'),'MRR',tr(lang,'TEAM','TEAM')],rows,M,y,[126,88,66,87,124],row_h=46,header_h=30,size=8)
    y-=31
    label(c,tr(lang,'CLIENTS AND RECURRING REVENUE','KUNDEN UND WIEDERKEHRENDER UMSATZ'),M,y)
    y-=24
    vals=[0,10,100,1000,10000]
    xs=[M+25+i*(CW-50)/4 for i in range(5)]
    chart_bottom=y-188
    for j in range(4):
        yy=chart_bottom+j*40
        line(c,M,yy,W-M,yy,HAIR,.55)
    pts=[]
    for i,v in enumerate(vals):
        py=chart_bottom+7+(i/4)**1.7*145
        pts.append((xs[i],py))
    for (x1,y1),(x2,y2) in zip(pts,pts[1:]): line(c,x1,y1,x2,y2,GREEN,2)
    for i,((x,yy),v) in enumerate(zip(pts,vals)):
        c.setFillColor(GREEN); c.circle(x,yy,3.5,fill=1,stroke=0)
        text(c,rows[i][0].split()[0],x,chart_bottom-15,7.6,'Mono',MUTED,'center')
        text(c,rows[i][2],x,yy+11,8.2,'Mono',INK,'center')
    note(c,tr(lang,'MRR targets: M0 €0; M1 ~€500-1k; M2 ~€10k; M3 ~€95k; M4 ~€950k. The M1/M2 milestone estimates differ slightly from Phase 2 range; the source is preserved.',
       'MRR-Ziele: M0 0 €; M1 ~500-1.000 €; M2 ~10.000 €; M3 ~95.000 €; M4 ~950.000 €. Die Schätzung für M2 weicht leicht von der Spanne der Phase 2 ab; die Quelle bleibt erhalten.'),chart_bottom-44,lang)
    c.showPage()

def page_financial(c,lang):
    y=page(c,lang,15,tr(lang,'A lean financial base','Schlanke Kostenbasis'),
           tr(lang,'14 · FINANCIAL MODEL','14 · FINANZMODELL'),
           tr(lang,'The source estimates a fixed base of about €150-350/month before variable AI use.',
              'Die Quelle schätzt eine Fixkostenbasis von etwa 150-350 €/Monat vor variabler KI-Nutzung.'))
    costs=[
      ('Vercel','~€20-150'),('Neon','~€0-35'),('Inngest','~€0-20'),
      ('Composio','~€50-100'),('Resend','~€0-20'),
      (tr(lang,'Domains + misc.','Domains + Sonstiges'),'~€10'),
    ]
    for i,(h,v) in enumerate(costs):
        col=i%3; row=i//3; x=M+col*((CW-16)/3+8); top=y-row*78
        rect(c,x,top-69,(CW-16)/3,69,WHITE,HAIR,5)
        text(c,h,x+10,top-21,10,'Geist')
        text(c,v,x+10,top-49,14,'Fraunces',GREEN)
    y-=179
    info_card(c,M,y,CW,86,tr(lang,'Variable AI cost','Variable KI-Kosten'),
      tr(lang,'Gemini API about €0.02-0.10 per agent run; heavier runs with tools cost more. The source expects profitability from client #5 onward, subject to actual costs and mix.',
         'Gemini API etwa 0,02-0,10 € je Agentenlauf; umfangreiche Toolläufe kosten mehr. Die Quelle erwartet Profitabilität ab Kunde #5, abhängig von tatsächlichen Kosten und Tarifmix.'),True,12,9)
    y-=118
    y=section(c,tr(lang,'DECEMBER 2027 SCENARIOS','SZENARIEN FÜR DEZEMBER 2027'),M,y)
    rows=[
      (tr(lang,'Conservative','Konservativ'),'250','~€20k' if lang=='en' else '~20.000 €',tr(lang,'Founder-led only; slow paid tests','Nur Gründervertrieb; langsame bezahlte Tests')),
      (tr(lang,'Base','Basis'),'500','~€45k' if lang=='en' else '~45.000 €',tr(lang,'Content, referrals, small paid','Inhalte, Empfehlungen, kleiner Anzeigenetat')),
      (tr(lang,'Ambitious','Ambitioniert'),'1,000' if lang=='en' else '1.000','~€90k' if lang=='en' else '~90.000 €',tr(lang,'Paid scales after payback proof','Anzeigen wachsen nach Amortisationsnachweis')),
    ]
    y=table(c,[tr(lang,'CASE','FALL'),tr(lang,'PAYING','ZAHLEND'),'MRR',tr(lang,'DRIVER','TREIBER')],rows,M,y,[104,63,88,236],row_h=51,header_h=28,size=8)
    note(c,tr(lang,'The full financial model lives in finance/unit-economics.md and is to be updated monthly by the Runway Analyst. All amounts shown are source assumptions or scenarios.',
      'Das vollständige Finanzmodell steht in finance/unit-economics.md und soll monatlich vom Runway-Analysten aktualisiert werden. Alle Beträge sind Annahmen oder Szenarien der Quelle.'),y-22,lang)
    c.showPage()

RISK_EN=[
 ('High','Marketing outruns product','Approval-gated depth; weekly feedback fixes; design partners'),
 ('Medium','Big players move down-market','Speed, SMB UX and German local focus'),
 ('Medium','AI run costs spike','Real credit debits, plan caps, model cost tuning'),
 ('Low','Germany-only ceiling','Four locales and Phase 3 international motion'),
 ('High','Founder bandwidth','Agents run ops; founder sells and decides'),
 ('Medium','GDPR/legal compliance','EU processing, approvals, legal review before scale'),
 ('Medium','Payment/VAT complexity','Track threshold; revisit Stripe Tax'),
]
RISK_DE=[
 ('Hoch','Marketing eilt Produkt voraus','Freigaben, wöchentliche Korrekturen, Designpartner'),
 ('Mittel','Konzerne rücken in KMU-Markt','Tempo, KMU-UX und deutscher Fokus'),
 ('Mittel','KI-Laufkosten steigen','Echte Kreditabbuchung, Limits, Modelloptimierung'),
 ('Niedrig','Grenze des deutschen Markts','Vier Sprachen, internationale Phase 3'),
 ('Hoch','Gründerkapazität','Agenten betreiben, Gründer verkauft/entscheidet'),
 ('Mittel','DSGVO und Recht','EU-Verarbeitung, Freigaben, Prüfung vor Wachstum'),
 ('Mittel','Zahlungen/Umsatzsteuer','Schwelle verfolgen; Stripe Tax erneut prüfen'),
]

def page_risks(c,lang):
    y=page(c,lang,16,tr(lang,'Risk is an operating question','Risiken sind Betriebsfragen'),
           tr(lang,'15 · RISK REGISTER','15 · RISIKOREGISTER'),
           tr(lang,'Seven risks from the source, each paired with its operational response.',
              'Sieben Risiken aus der Quelle, jeweils mit operativer Gegenmaßnahme.'))
    rows=RISK_EN if lang=='en' else RISK_DE
    y=table(c,[tr(lang,'SEVERITY','STUFE'),tr(lang,'RISK','RISIKO'),tr(lang,'MITIGATION','GEGENMASSNAHME')],rows,M,y,[76,180,235],row_h=58,header_h=30,size=8)
    y-=25
    rect(c,M,y-91,CW,91,TINT,HAIR,5)
    label(c,tr(lang,'OPERATING RULE','BETRIEBSREGEL'),M+13,y-22)
    para(c,tr(lang,'No paid-marketing scale before product depth, credit accounting, approval reliability and legal review are proven. Every external-facing action remains approval-gated.',
      'Keine Skalierung bezahlter Werbung, bevor Produkttiefe, Kreditabrechnung, Freigabezuverlässigkeit und rechtliche Prüfung belegt sind. Jede nach außen wirkende Aktion bleibt freigabepflichtig.'),M+13,y-43,CW-26,9,13)
    c.showPage()

def page_investor(c,lang):
    y=page(c,lang,17,tr(lang,'Evidence before acceleration','Nachweise vor Beschleunigung'),
           tr(lang,'16 · INVESTOR NARRATIVE & NEXT ACTIONS','16 · INVESTORENARGUMENT & NÄCHSTE SCHRITTE'),
           tr(lang,'The raise is conditional. Phase 0 proof comes first.',
              'Die Finanzierungsrunde ist bedingt. Zuerst kommen Nachweise aus Phase 0.'))
    cards=[
      (tr(lang,'PRODUCT','PRODUKT'),tr(lang,'Live platform, live billing, org-chart onboarding, approvals and four locales.','Live-Plattform, Live-Abrechnung, Organigramm-Onboarding, Freigaben und vier Sprachen.')),
      (tr(lang,'PROOF','NACHWEIS'),tr(lang,'Run RunKilo with RunKilo; dogfood /runkilo and Kugelpuls as operating tests.','RunKilo mit RunKilo betreiben; /runkilo und Kugelpuls als Praxistests nutzen.')),
      (tr(lang,'ASK, WHEN READY','FINANZIERUNG'),tr(lang,'~€500k-1.5M pre-seed/seed for acquisition plus 2-4 hires, only after M2 evidence. Until then, revenue-funded.','~500.000-1,5 Mio. € Pre-Seed/Seed für Akquise plus 2-4 Einstellungen, erst nach M2-Nachweis. Bis dahin umsatzfinanziert.')),
    ]
    cw=(CW-16)/3
    for i,(h,b) in enumerate(cards): info_card(c,M+i*(cw+8),y,cw,145,h,b,i==2,10.4,8.7)
    y-=173
    y=section(c,tr(lang,'DAY-1 CHECKLIST · SOURCE STATUS','CHECKLISTE FÜR TAG 1 · QUELLSTATUS'),M,y)
    checks=[
      ('done',tr(lang,'Billing live; real pricing shown','Abrechnung live; echte Preise sichtbar')),
      ('done',tr(lang,'Logo/media kit produced and applied','Logo/Medienkit erstellt und eingesetzt')),
      ('next',tr(lang,'Hire AI CEO, Compliance, Customer Success','KI-CEO, Compliance, Customer Success einstellen')),
      ('next',tr(lang,'Activate hello@ and complete social credibility','hello@ aktivieren und Social-Profile vervollständigen')),
      ('next',tr(lang,'Run Kugelpuls and /runkilo daily; log fixes','Kugelpuls und /runkilo täglich nutzen; Fehler erfassen')),
      ('next',tr(lang,'Publish DE/EN demo assets and set weekly review','DE/EN-Demos veröffentlichen; Wochenrückblick einrichten')),
      ('next',tr(lang,'Prepare design-partner offer and source lead lists','Designpartner-Angebot und Leadlisten vorbereiten')),
      ('next',tr(lang,'No outreach until Phase 0 gate passes','Keine Ansprache vor Freigabe von Phase 0')),
    ]
    for i,(sign,s) in enumerate(checks):
        yy=y-i*33
        rect(c,M,yy-24,CW,31,ZEBRA if i%2 else WHITE,HAIR,3)
        status=tr(lang,'DONE' if sign=='done' else 'NEXT','FERTIG' if sign=='done' else 'OFFEN')
        text(c,status,M+10,yy-14,7.2,'Mono',GREEN)
        text(c,s,M+66,yy-14,8.8,'Geist')
    rect(c,M,76,CW,39,INK,None,4)
    text(c,'Peter  ·  hello@runkilo.com  ·  runkilo.com',W/2,91,9,'Geist',PAPER,'center')
    c.showPage()

PAGES=[cover,page_numbers,page_product,page_org,page_workforce,page_market,
       page_competitors,page_icp,page_model,page_rhythm,page_phase0,
       page_phase12,page_phase34,page_milestones,page_financial,page_risks,
       page_investor,back]

def build(lang):
    output=OUT/f'masterplan-{lang}.pdf'
    c=canvas.Canvas(str(output),pagesize=A4,pageCompression=1)
    c.setTitle('RunKilo Master Plan' if lang=='en' else 'RunKilo Masterplan')
    c.setAuthor('RunKilo')
    c.setSubject('Investor and board edition, version 1.1')
    for fn in PAGES: fn(c,lang)
    c.save()
    print(output,output.stat().st_size,'bytes',len(PAGES),'pages')

if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    for lang in ('en','de'): build(lang)
