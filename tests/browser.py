"""Exercise the actual student UI against a local checkout or a deployed Pages URL."""

import os
import threading
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import Page, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


@contextmanager
def site():
    if url := os.environ.get("COURSE_URL"):
        yield url
        return
    with ThreadingHTTPServer(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()


def sql(page: Page, text: str):
    editor = page.locator(".cm-content")
    editor.click()
    page.keyboard.press("ControlOrMeta+a")
    page.keyboard.insert_text(text)
    page.locator("#run").click()


def reported(page: Page, message: str):
    page.wait_for_function(
        "() => !document.querySelector('#run').disabled && document.querySelector('#run').textContent.includes('Run')"
    )
    report = page.locator("#report").inner_text()
    assert message in report, (page.url, report)


def explore(page: Page, index: int):
    def pick(option: str):
        button = page.locator(f'[data-option="{option}"]')
        button.click()
        assert button.get_attribute("aria-pressed") == "true"

    if index == 1:
        for option, total in [
            ("v1", "€1,000"),
            ("v2", "€600"),
            ("duplicate", "€1,000"),
            ("empty", "€0"),
        ]:
            pick(option)
            assert page.locator(".metric-card strong").inner_text() == total
            assert "€1,250" in page.locator(".metric-card").inner_text()
            if option == "duplicate":
                assert "€1,400" in page.locator(".finding").inner_text()
    if index == 2:
        for depth, paths, edges in [(1, 0, 1), (2, 2, 3), (3, 4, 5), (4, 4, 5)]:
            pick(str(depth))
            assert page.locator(".path-row").count() == paths
            assert page.locator("svg .reached").count() == edges
            for row in page.locator(".path-row").all_inner_texts():
                nodes = row.split(" → ")
                assert len(nodes) == len(set(nodes))
            if depth > 1:
                assert "2 reports" in page.locator(".route-view strong").inner_text()
    if index == 3:
        for revision, eligible in [("v1", "€1,000"), ("v2", "€600")]:
            pick(revision)
            for label, totals in [
                ("Sales", [eligible, "€1,250"]),
                ("Board sales", [eligible]),
                ("Operations sales", ["€1,250"]),
            ]:
                pick(label)
                assert page.locator(".term strong").all_inner_texts() == totals
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator(".trace summary").click()
    assert "SELECT" in page.locator(".trace pre").inner_text()
    page.locator(".trace summary").click()
    for note in page.locator(".takeaways details").all():
        note.locator("summary").click()
        assert note.locator("p").is_visible()
        note.locator("summary").click()
    for choice in range(3):
        page.locator(f'[data-choice="{choice}"]').click()
        assert page.locator("#feedback").get_attribute("class") == (
            "right" if choice == [1, 2, 0][index - 1] else "retry"
        )
    assert page.locator("#output").is_disabled()


def verify_case(page: Page, index: int):
    # Test the business conclusion with SQL independent of the supplied solution.
    queries = {
        1: (
            "SELECT revision, sum(if(account='C',500,eur)), sum(eur) FILTER (WHERE eligible) FROM decisions GROUP BY revision ORDER BY revision",
            [["v1", "1500", "1000"], ["v2", "1500", "600"]],
        ),
        2: (
            """WITH RECURSIVE paths(node, seen) AS (
           SELECT 'rule',['rule'] UNION ALL
           SELECT dst, list_append(seen,dst) FROM paths JOIN edges ON node=src
           WHERE kind <> 'ownedBy' AND NOT (src='board' AND dst='forecast')
           AND NOT list_contains(seen,dst))
           SELECT node,count(*) FROM paths WHERE node IN ('board','forecast')
           GROUP BY node ORDER BY node""",
            [["board", "2"], ["forecast", "1"]],
        ),
        3: (
            "SELECT id, revision, eur FROM measurements WHERE id='E' AND revision='v2'",
            [["E", "v2", "600"]],
        ),
    }
    query, expected = queries[index]
    sql(page, query)
    reported(page, "differs")
    actual = page.locator("#pane tbody tr").evaluate_all(
        "rows=>rows.map(r=>Array.from(r.cells,c=>c.textContent))"
    )
    assert actual == expected, (index, actual)
    page.locator("#reset").click()


def exercise(page: Page, index: int):
    selector = f'nav a[href="#w{index:02}"]'
    if page.locator("#menu").is_visible():
        page.locator("#menu").click()
    page.locator(selector).click()
    page.locator(selector + '[aria-current="page"]').wait_for(state="attached")
    page.locator("#run:enabled").wait_for()
    page.locator("#pane table").first.wait_for()
    assert page.locator(".bench").evaluate("el=>getComputedStyle(el).display==='grid'")
    assert page.locator("#menu").is_visible() == page.evaluate("innerWidth <= 1020")
    if index == 1:
        assert page.locator("#pane").evaluate("e=>e.scrollHeight<=e.clientHeight+1")
    assert page.locator("#pane table").count() >= 1, (
        page.url,
        page.locator("#report").inner_text(),
    )
    assert page.locator(".reading a").count() >= 2
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url
    if index <= 3:
        explore(page, index)
        verify_case(page, index)
    page.locator("#lesson > .help summary").click()
    assert page.locator("#lesson > .help p").is_visible()
    page.locator("#run").click()
    reported(page, "Starter result")
    page.locator("#solve").click()
    page.locator("#run").click()
    reported(page, "Exercise passed")
    assert page.locator("#pane tbody tr").count() > 0
    page.locator("#reset").click()
    assert page.locator("#output").is_disabled()
    print(index, page.title(), "passed", flush=True)


with site() as url, sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 920})
    errors = []
    external = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "request",
        lambda req: (
            external.append(req.url)
            if urlparse(req.url).scheme in {"http", "https"}
            and urlparse(req.url).netloc != urlparse(url).netloc
            else None
        ),
    )
    page.set_default_timeout(65000)
    page.goto(url)
    page.wait_for_selector("#run:enabled")
    page.set_default_timeout(18000)
    print(page.locator("#state").inner_text(), url)
    count = len(list(Path("lessons").glob("[0-9][0-9]-*.js")))
    assert page.locator("nav a").count() == count
    for i in range(1, count + 1):
        exercise(page, i)
    assert page.locator("progress").get_attribute("value") == str(count)
    page.reload()
    page.wait_for_selector("#run:enabled")
    assert page.locator("progress").get_attribute("value") == str(count)
    sql(page, "SELECT 9007199254740993::BIGINT, '<b>safe</b>', NULL;")
    reported(page, "differs")
    assert "9007199254740993" in page.locator("#pane").inner_text()
    assert page.locator("#pane b").count() == 0
    with page.expect_download() as downloaded:
        page.locator("#csv").click()
    assert "9007199254740993" in downloaded.value.path().read_text()
    sql(page, "SELECT FROM ;")
    page.locator("#report.error").wait_for()
    page.locator("#reset").click()
    page.locator("#run").click()
    reported(page, "Starter result")
    sql(page, "SELECT sum(sqrt(i)) FROM range(10000000000) t(i);")
    page.get_by_role("button", name="Stop").click()
    reported(page, "Stopped")
    page.locator("#reset").click()
    page.locator("#run").click()
    reported(page, "Starter result")
    page.set_viewport_size({"width": 375, "height": 812})
    for i in range(1, count + 1):
        exercise(page, i)
    page.goto(url + "publishing/filter.html")
    page.get_by_text("€1,000", exact=True).wait_for()
    for mask in range(8):
        total = 0
        for bit, amount in enumerate((600, 400, 250)):
            selected = bool(mask & (1 << bit))
            page.locator("input").nth(bit).set_checked(selected)
            total += amount * selected
        page.wait_for_function(
            "s=>document.querySelector('#amount').innerText===s", arg=f"€{total:,}"
        )
    for preset, amount in [("#second", "€600"), ("#first", "€1,000")]:
        page.locator(preset).click()
        page.wait_for_function(
            "s=>document.querySelector('#amount').innerText===s", arg=amount
        )
    assert page.locator("code").text_content() == Path("labs/01_filter.sql").read_text()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    assert not external, external
    browser.close()
    print(
        "Both viewports, SQL edits, progress, CSV, error recovery, cancel and request scope passed."
    )
