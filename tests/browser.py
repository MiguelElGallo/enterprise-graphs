"""Exercise the actual student UI against a local checkout or a deployed Pages URL."""

import json
import os
import threading
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import Page, sync_playwright

published = json.loads(Path("published.json").read_text())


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


def tutorial(page: Page, index: int):
    move = page.locator("#move")
    progress = page.locator("progress")
    previous = int(progress.get_attribute("value") or 0)

    def check_report(fixed: bool):
        page.wait_for_selector("#move:enabled")
        assert page.locator("#more").is_visible() == fixed
        assert not page.locator("#store-sql").is_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if index == 1:
            assert page.locator("#store-list tr").all_inner_texts() == [
                "Harbor\tNorth\t€600",
                "Station\t" + ("South" if fixed else "North") + "\t€400",
                "Market\tSouth\t€250",
            ]
            assert page.locator("#company").inner_text() == "€1,250"
            assert page.locator("#north").text_content() == (
                "€1,000 €600" if fixed else "€1,000"
            )
        if index == 2:
            paths = page.locator(".copy-map ol")
            assert paths.nth(0).locator("b").all_inner_texts() == [
                "Weekly email",
                "Monday slides",
            ]
            assert paths.nth(1).locator("b").all_inner_texts() == ["Company summary"]
            assert page.locator(".copy-map [role=img]").count() == 3
            assert page.locator(".unaffected b").inner_text() == "Company summary"
            assert page.locator(".unaffected strong").count() == 0
            if fixed:
                assert page.locator(".current b").inner_text() == "Weekly email"
                assert page.locator(".current strong").inner_text() == "€600"
                assert page.locator(".stale b").inner_text() == "Monday slides"
                assert page.locator(".stale strong").inner_text() == "€1,000"
                assert (
                    "Update the slides to €600" in page.locator("#outcome").inner_text()
                )
            else:
                assert page.locator(".pending").count() == 2
                assert paths.locator("strong").count() == 0
        if index == 3:
            assert page.locator(".definitions strong").all_inner_texts() == [
                "€600",
                "€1,250",
            ]
            assert page.locator(".definitions b").all_inner_texts() == (
                ["North sales", "Company sales"] if fixed else []
            )
            assert page.locator(".definitions p").all_inner_texts() == (
                ["Harbor", "Harbor, Station, Market"] if fixed else []
            )

    check_report(False)
    move.press("Enter")
    check_report(True)
    assert ["dependency", "directed path", "label"][index - 1] in page.locator(
        ".idea"
    ).inner_text()
    expected_choice = [1, 1, 2][index - 1]
    choices = page.locator("[data-choice]")
    for n in range(choices.count()):
        if n != expected_choice:
            choices.nth(n).click()
            assert page.locator("#feedback.retry").inner_text()
            assert progress.get_attribute("value") == str(previous)
            assert not page.locator(".handoff").is_visible()
    choices.nth(expected_choice).click()
    assert f"finished Lesson {index}" in page.locator("#feedback.right").inner_text()
    assert progress.get_attribute("value") == str(max(previous, index))
    position = published.index(f"{index:02}")
    expected_target = (
        "#w" + published[position + 1]
        if position + 1 < len(published)
        else "guide.html"
    )
    assert page.locator(".handoff a").get_attribute("href") == expected_target
    choices.nth((expected_choice + 1) % choices.count()).click()
    assert page.locator(".handoff").is_visible()
    assert progress.get_attribute("value") == str(max(previous, index))
    choices.nth(expected_choice).click()
    for name in ["graph", "workplace", "reference"]:
        page.locator(f"#{name} > summary").click()
        assert page.locator(f"#{name} p").first.is_visible()
    assert page.locator('#more a[href^="https:"]').count() >= 2
    if index == 1:
        assert page.locator(".store-graph b").all_inner_texts() == [
            "Sales records",
            "Store list",
        ]
    page.locator(".setup summary").click()
    assert ["UPDATE regions", "TABLE links", "TABLE glossary"][
        index - 1
    ] in page.locator(".setup pre").inner_text()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    editor = page.locator("#store-sql")
    starter = editor.input_value()
    company = [
        "Company summary",
        "Sales",
        "Company sales",
        "1250",
        "Harbor, Station, Market",
    ]
    source, replacement, start_rows, edit_rows = [
        ("North", "South", [["600"]], [["650"]]),
        (
            "North total",
            "All stores",
            [
                ["North total", "Weekly email", "600"],
                ["Weekly email", "Monday slides", "1000"],
            ],
            [["All stores", "Company summary", "1250"]],
        ),
        (
            "'Sales'",
            "'Company sales'",
            [["Weekly email", "Sales", "North sales", "600", "Harbor"], company],
            [company],
        ),
    ][index - 1]
    report = page.locator("#example").inner_text()
    for query, rows in [
        (starter, start_rows),
        ("SELECT FROM ;", None),
        (starter.replace(source, replacement), edit_rows),
    ]:
        editor.fill(query)
        page.locator("#run").click()
        page.wait_for_selector("#run:enabled")
        if rows:
            actual = page.locator("#sql-result tbody tr").evaluate_all(
                "rows=>rows.map(r=>Array.from(r.cells,c=>c.textContent))"
            )
            assert actual == rows, (page.url, actual)
        else:
            assert "Error" in page.locator("#sql-result").inner_text()
        assert page.locator("#example").inner_text() == report
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#reset").click()
    assert editor.input_value() == starter
    assert not page.locator("#sql-result").inner_text()
    with page.expect_download() as downloaded:
        page.locator("#reference a[download]").click()
    lab = ["stores.sql", "02_walk.sql", "definitions.sql"][index - 1]
    assert downloaded.value.path().read_bytes() == (Path("labs") / lab).read_bytes()
    move.click()
    check_report(False)
    assert progress.get_attribute("value") == str(max(previous, index))
    print(index, page.title(), "passed", flush=True)


def keyboard_navigation(page: Page, url: str):
    for width, height in [(320, 568), (568, 320)]:
        page.set_viewport_size({"width": width, "height": height})
        for i in [1, 2, 3]:
            page.goto(url + f"#w{i:02}")
            page.locator(f'nav [href="#w{i:02}"][aria-current]').wait_for(
                state="attached"
            )
            page.wait_for_selector("#move:enabled")
            page.locator("#menu").press("Enter")
            page.locator("nav a").first.press("Escape")
            assert page.locator("#menu:focus").count() == 1
            page.keyboard.press("Enter")
            page.locator(".links a").last.press("Tab")
            assert not page.locator("#outline").is_visible()
            assert page.locator("#move:focus").count() == 1
            page.keyboard.press("Enter")
            page.locator("#more").wait_for()
            for button in ["#move", "#run"]:
                if button == "#run":
                    page.locator("#reference > summary").press("Enter")
                    page.locator("#run").press("Enter")
                    page.locator("#sql-result table").wait_for()
                assert page.locator(button + ":focus").count() == 1
                assert page.locator(button).evaluate("""e => {
                  const r=e.getBoundingClientRect()
                  return r.top >= document.querySelector("header").getBoundingClientRect().bottom && r.bottom <= innerHeight+1
                }"""), (width, i, button)
                assert page.evaluate(
                    "document.documentElement.scrollWidth <= innerWidth"
                )
            if i < 3:
                page.locator("[data-choice]").nth(1).press("Enter")
                page.locator(".handoff a").press("Enter")
                page.locator(f'nav [href="#w{i + 1:02}"][aria-current]').wait_for(
                    state="attached"
                )
                page.wait_for_selector("#move:enabled")


def exercise(page: Page, index: int):
    selector = f'nav a[href="#w{index:02}"]'
    if page.locator("#menu").is_visible():
        page.locator("#menu").click()
    page.locator(selector).click()
    page.locator(selector + '[aria-current="page"]').wait_for(state="attached")
    assert not page.locator('a[href$="NOTICES.txt"]').count()
    if index <= 3:
        tutorial(page, index)
        return
    page.locator("#run:enabled").wait_for()
    page.locator("#pane table").first.wait_for()
    assert page.locator(".bench").evaluate("el=>getComputedStyle(el).display==='grid'")
    assert page.locator("#menu").is_visible() == page.evaluate("innerWidth <= 1020")
    assert page.locator("#pane table").count() >= 1, (
        page.url,
        page.locator("#report").inner_text(),
    )
    assert page.locator(".reading a").count() >= 2
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url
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
    page.wait_for_selector("#move:enabled")
    page.set_default_timeout(18000)
    print(page.locator("#state").inner_text(), url)
    count = len(published)
    assert page.locator("nav a").evaluate_all("links=>links.map(a=>a.hash)") == [
        "#w" + i for i in published
    ]
    assert page.locator("progress").get_attribute("max") == str(count)
    for lesson_id in published:
        exercise(page, int(lesson_id))
    assert page.locator("progress").get_attribute("value") == str(count)
    page.reload()
    if int(published[-1]) <= 3:
        page.wait_for_selector("#move:enabled")
        assert page.locator("progress").get_attribute("value") == str(count)
        page.goto(url + "#w16")
        page.wait_for_url(url + "#w01")
        page.wait_for_selector("#move:enabled")
        assert page.locator("nav [aria-current]").get_attribute("href") == "#w01"
    else:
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
    for lesson_id in published:
        exercise(page, int(lesson_id))
    keyboard_navigation(page, url)
    page.locator("#menu").click()
    page.get_by_role("link", name="About this course").click()
    assert page.url == url + "about.html"
    assert page.get_by_role("heading", name="Software credits").is_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator('a[href="assets/NOTICES.txt"]').click()
    assert "DuckDB and DuckDB-Wasm" in page.locator("body").inner_text()
    if not os.environ.get("ALL_LESSONS_PREVIEW"):
        page.goto(url + "guide.html")
        guide_links = page.locator('a[href*="#w"]').evaluate_all(
            "links=>links.map(a=>a.hash)"
        )
        assert set(guide_links) == {"#w" + i for i in published}
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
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
        "Browser checks passed for the published lessons, progress, links and downloads."
    )
