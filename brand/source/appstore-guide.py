import html, os
D = open('/home/claude/devotions/store/appstore/description.txt').read().rstrip()
RAW = 'https://raw.githubusercontent.com/lykadoodles/devotions/main/store/appstore/'
FOLDER = 'https://github.com/lykadoodles/devotions/tree/main/store/appstore'
shots = ['01-today','02-reader','03-planner','04-notebook','05-bday','06-card','07-prayer','08-bible','09-journey']
def box(t): return f'<pre class="copy">{html.escape(t)}</pre>'
import base64, io
from PIL import Image
def th(n):
    im=Image.open(f'/home/claude/devotions/store/appstore/{n}.png').convert('RGB'); im.thumbnail((240,520)); b=io.BytesIO(); im.save(b,'JPEG',quality=80); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
thumbs = ''.join(f'<a href="{RAW}{s}.png"><figure><img src="{th(s)}"><figcaption>{s}.png</figcaption></figure></a>' for s in shots)
links = ''.join(f'<li><a href="{RAW}{s}.png">{s}.png</a></li>' for s in shots)
step = lambda n, title, body: f'<section class="step"><div class="num">{n}</div><div class="body"><h2>{title}</h2>{body}</div></section>'
S = []
S.append(step(1,'Save the 9 screenshots to your Photos', f'''<p>Tap each link below on your iPhone. When the picture opens, <b>press and hold it → Save to Photos</b>. Do all 9.</p>
<div class="thumbs">{thumbs}</div><ol class="links">{links}</ol><p class="small">All files: <a href="{FOLDER}">{FOLDER}</a></p>'''))
S.append(step(2,'Open the app page', '<p>Go to <b>appstoreconnect.apple.com</b> → <b>Apps</b> → <b>Lamp - Bible in a Year</b> → <b>iOS App Version 1.0</b> (status "Prepare for Submission"). Scroll down and fill in each part below. Tap <b>Save</b> at the top every now and then.</p>'))
S.append(step(3,'Previews and Screenshots', '<p>Choose <b>iPhone 6.9" Display</b> (ignore iPhone Duo). Tap to upload and pick the 9 photos <b>in order, 01 to 09</b>.</p>'))
S.append(step(4,'Promotional Text', box('Read the whole Bible in a year, about 15 minutes a day. New on iPhone: guided prayer, audio Bible, planner with birthday greetings, and a notebook for sermon notes.')))
S.append(step(5,'Description', '<p>Copy the whole text on the last pages of this guide (<b>"Description to paste"</b>) into the Description box.</p>'))
S.append(step(6,'Keywords', box('devotional,daily,reading plan,prayer,journal,planner,notebook,sermon notes,tagalog,cebuano,kjv,nlt')))
S.append(step(7,'Support URL and Marketing URL', '<p>Same link in both:</p>'+box('https://lykadoodles.github.io/devotions/')))
S.append(step(8,'Copyright', box('2026 Angelica Quebec')))
S.append(step(9,'Build', '<p>Under <b>Build</b>, tap <b>Add Build</b> → choose <b>33</b> → Done. If it asks about encryption, choose <b>None of the algorithms mentioned above</b>.</p>'))
S.append(step(10,'App Review Information', '<p><b>Sign-in required:</b> untick. Contact: Ate Lyka\'s name, phone number and email. <b>Notes:</b></p>'+box('Lamp is a free Bible-in-a-year devotional app. No account or sign-in is needed; all data stays on the device. To try it: tap through the short welcome, then "Start today\'s devotion" on the Today tab. The Planner tab, Notebook (in Journey) and Prayer tab work offline. Audio uses the device\'s built-in text-to-speech voices.')))
S.append(step(11,'Version Release', '<p>Choose <b>Manually release this version</b>, so we can announce it at the same time. Then tap <b>Save</b> at the top.</p>'))
S.append(step(12,'App Information', '<p>Tap <b>☰</b> (top left) or <b>Distribution ›</b> → <b>App Information</b>:</p><ul><li><b>Subtitle:</b></li></ul>'+box('Daily devotion, plan & prayer')+'<ul><li><b>Category:</b> Reference. <b>Secondary:</b> Lifestyle</li><li><b>Age Rating → Set Up:</b> answer <b>None / No</b> to everything → Save (gives 4+)</li></ul><p>Tap <b>Save</b>.</p>'))
S.append(step(13,'App Privacy', '<p><b>Privacy Policy URL:</b></p>'+box('https://lykadoodles.github.io/devotions/privacy.html')+'<p>Then <b>Get Started</b> → <b>No, we do not collect data from this app</b> → Save → <b>Publish</b>.</p>'))
S.append(step(14,'Pricing and Availability', '<p><b>Price:</b> Free (USD 0.00). <b>Availability:</b> all countries, but <b>untick China mainland</b>. Save.</p>'))
S.append(step(15,'Submit 🎉', '<p>Back on <b>iOS App Version 1.0</b> → <b>Add for Review</b> → <b>Submit for Review</b>.</p><p>Apple usually answers in 1–3 days. If anything is red or missing, the page says which part: just screenshot it and send to Ate Lyka.</p>'))
desc = f'<section class="desc"><h1 class="dh">Description to paste</h1><p class="small">Copy everything in the box (3,848 of 4,000 characters).</p>{box(D)}</section>'
im=Image.open('/home/claude/devotions/store/icon-512.png').convert('RGB'); im.thumbnail((160,160)); b=io.BytesIO(); im.save(b,'PNG'); ICON='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
page = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Manrope;src:url(../../www/fonts/manrope-latin-800-normal.woff2);font-weight:800}}
@font-face{{font-family:Manrope;src:url(../../www/fonts/manrope-latin-500-normal.woff2);font-weight:500}}
@page{{size:A4;margin:16mm 15mm}}
body{{font-family:Manrope,sans-serif;font-weight:500;color:#1b2440;font-size:12.5pt;line-height:1.45}}
a{{color:#2453E6}}
.hero{{background:linear-gradient(135deg,#4f7dff,#2453E6 55%,#1a3cb8);color:#fff;border-radius:16px;padding:22px 24px;margin-bottom:18px;display:flex;gap:18px;align-items:center}}
.hero img{{width:64px;height:64px;border-radius:15px}}
.hero h1{{margin:0;font-weight:800;font-size:22pt;line-height:1.1}} .hero p{{margin:4px 0 0;opacity:.9}}
.step{{display:flex;gap:14px;margin:0 0 14px;break-inside:avoid}}
.num{{flex:none;width:30px;height:30px;border-radius:50%;background:#2453E6;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:12pt;margin-top:2px}}
.body{{flex:1;min-width:0}} h2{{font-weight:800;font-size:14pt;margin:3px 0 4px}} p{{margin:4px 0}} ul{{margin:4px 0;padding-left:20px}}
.copy{{white-space:pre-wrap;word-wrap:break-word;font-family:Manrope,sans-serif;font-size:11pt;background:#FFF7D6;border:1.5px solid #FFD166;border-radius:10px;padding:9px 12px;margin:6px 0}}
.thumbs{{display:grid;grid-template-columns:repeat(9,1fr);gap:5px;margin:8px 0}} .thumbs a{{text-decoration:none}}
figure{{margin:0}} figure img{{width:100%;border-radius:6px;display:block}} figcaption{{font-size:6pt;text-align:center;color:#5a6480}}
.links{{columns:3;font-size:10.5pt;margin:6px 0;padding-left:22px}} .small{{font-size:10pt;color:#5a6480}}
.desc{{break-before:page}} .dh{{font-weight:800;font-size:18pt;margin:0 0 4px}} .desc .copy{{font-size:10pt;line-height:1.4}}
</style></head><body>
<div class="hero"><img src="{ICON}"><div><h1>Launch Lamp on the App Store</h1><p>Step-by-step guide for Ashley · about 15 minutes · {len(S)} steps</p></div></div>
{''.join(S)}{desc}</body></html>'''
open('/home/claude/devotions/store/appstore/guide.html','w').write(page)
