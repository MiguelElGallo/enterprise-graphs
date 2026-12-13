"""Rebuild the local guide and social card. Run with the optional dependencies in README."""

import json
import re
from pathlib import Path

import markdown
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
plan = Path("PLAN.md").read_text()
weeks = re.findall(r"^### (\d+) · (.+)$", plan, re.MULTILINE)
published = json.loads(Path("published.json").read_text())
assert [week for week, _ in weeks] == published, "Align PLAN.md with published.json"


def render(source):
    text = markdown.markdown(source, extensions=["tables", "fenced_code"])
    return text.replace("<table>", '<div class="scroll"><table>').replace(
        "</table>", "</table></div>"
    )


body = render(re.sub(r'<a id="w[0-9]+"></a>', "", plan))
body = re.sub(r"<h3>(\d+) · ", r'<h3 id="w\1"><span>\1</span> ', body)
body = body.replace('href="publishing/KIT.md"', 'href="#kit"').replace(
    'href="RESEARCH.md"', 'href="#research"'
)
brief = render(Path("reading.md").read_text())
kit = render(Path("publishing/KIT.md").read_text())
kit = re.sub(r'href="(?!https://|\.\./)', 'href="publishing/', kit).replace(
    'href="../', 'href="'
)
jumps = "".join(f'<a href="#w{n}" title="{title}">{n}</a>' for n, title in weeks)
html = (
    """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Enterprise graphs · Field guide</title>
<meta name="description" content="Learn about report dependencies, directed paths and business definitions with three store examples.">
<meta property="og:title" content="Enterprise graphs, one question at a time">
<meta property="og:description" content="Trace the same number through three hands-on lessons.">
<meta property="og:image" content="https://miguelelgallo.github.io/enterprise-graphs/publishing/week-01.png">
<meta property="og:url" content="https://miguelelgallo.github.io/enterprise-graphs/">
<style>
*{box-sizing:border-box}html{scroll-padding-top:20px}body{margin:0;color:#153039;background:#f8f8f3;font:17px/1.65 system-ui,sans-serif}
main{max-width:1180px;display:grid;grid-template-columns:215px minmax(0,1fr);gap:65px;margin:auto;padding:5vh 4% 12vh}
aside{position:sticky;top:6vh;align-self:start}aside>a{display:block;padding:7px 0;font-weight:600;text-decoration:none}
a{color:#006a60;text-underline-offset:3px}a:hover{color:#ad4717}nav{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0 26px}
nav a{text-align:center;background:#e6eeea;border-radius:4px;padding:7px 0;text-decoration:none;font:16px/1.6 monospace}
header,small{display:block;letter-spacing:1.6px;color:#0a665a;font:600 12px/1.4 monospace;text-transform:uppercase}
h1,h2,h3{line-height:1.15;letter-spacing:-.025em;text-wrap:balance}
h1{font:normal clamp(38px,5.1vw,65px)/1.05 Georgia,serif;margin:20px 0}
h2{font:normal 35px/1.22 Georgia,serif;margin:46px 0 18px;border-top:2px solid #16373a;padding-top:24px}
h3{font-size:24px;margin:36px 0 18px;padding:12px 0;border-bottom:1px solid #c1d2c8}
h3 span{color:#067769;font:600 21px monospace;margin-right:8px}h3:target{background:#ffefd2}
code{font:90% monospace;background:#e5ece8;padding:3px 4px;overflow-wrap:anywhere}
.scroll{overflow:auto}table{border-collapse:collapse;font-size:15px;line-height:1.5;width:100%}td,th{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid #d6dfd8}th{background:#153942;color:#fff}
p{margin:13px 0}li{margin:8px 0}.start{display:block;color:white;background:#136458;text-decoration:none;padding:14px 18px;border-radius:5px;margin:22px 0}
.start:hover{color:#fbe7ad}section{margin-top:85px;border-top:7px solid #0b675c;padding-top:20px}
@media(max-width:850px){main{display:block;padding:20px 5%}aside{position:static;font-size:15px}aside>a{display:inline-block;margin-right:12px}nav{grid-template-columns:repeat(3,1fr);margin:8px 0 16px}nav a{font-size:13px}h2{font-size:29px}h3{font-size:22px}td,th{padding:7px}article{overflow-wrap:anywhere}.scroll table{min-width:540px}}
@media print{aside,.start{display:none}main{display:block}body{font-size:11pt}section{break-before:page}h2,h3{break-after:avoid}tr{break-inside:avoid}.scroll{overflow:visible}.scroll table{min-width:0}}
</style>
<main><aside><small>Jump to lesson</small><nav>"""
    + jumps
    + """</nav>
<a href="#plan">Weekly plan</a><a href="#research">Further reading</a><a href="#kit">Publishing kit</a>
<a href="about.html">About this course</a>
<a href="https://github.com/MiguelElGallo/enterprise-graphs">GitHub ↗</a></aside>
<article id="plan"><header>Field guide &nbsp; / &nbsp; Graph foundations</header>"""
    + body.replace(
        "</h1>",
        '</h1><a class="start" href="index.html">Open the interactive classroom &nbsp; →</a>',
        1,
    )
    + """
<section id="research"><header>Reading notes &nbsp; / &nbsp; Graph foundations</header>"""
    + brief
    + """</section>
<section id="kit"><header>Editorial resources</header>"""
    + kit
    + """</section></article></main></html>"""
)
Path("guide.html").write_text(html)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width": 1200, "height": 675})
    page.goto((root / "publishing/week-01.html").as_uri())
    page.screenshot(path="publishing/week-01.png")
    page.goto((root / "guide.html").as_uri())
    assert page.locator("h3[id]").count() == len(published)
    for anchor in page.locator("a").all():
        href = anchor.get_attribute("href") or ""
        if "#w" in href and (href.startswith("#") or "enterprise-graphs/" in href):
            assert href.split("#w")[-1] in published, href
        if href.startswith("#"):
            assert page.locator(href).count() == 1, href
        elif not href.startswith("https://"):
            assert (root / href).is_file(), href
    for w in (1200, 375):
        page.set_viewport_size({"width": w, "height": 810})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    browser.close()
print("Field guide links and responsive layout passed.")
