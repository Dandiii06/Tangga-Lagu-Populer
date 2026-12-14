"""Menjalankan aplikasi di Chromium headless untuk membuat screenshot dan grafik README.
Pemakaian: python scripts/capture.py   (server harus berjalan di http://localhost:5173)
"""
import base64, json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "screenshots"
RES = ROOT / "results"
SHOTS.mkdir(exist_ok=True); RES.mkdir(exist_ok=True)
URL = "http://localhost:5173/"

def save_canvas(page, selector, path):
    data = page.evaluate(f"document.querySelector('{selector}').toDataURL('image/png')")
    Path(path).write_bytes(base64.b64decode(data.split(",", 1)[1]))

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1280, "height": 900}, device_scale_factor=1)
    page.goto(URL)
    page.wait_for_selector("#dataset-status[data-state='ok']", timeout=30000)

    # --- fitur 1: urutkan chart (Merge Sort, acak, n=1000)
    page.check("input[name=algo][value=merge]")
    page.select_option("#scenario", "average")
    page.fill("#size", "1000")
    page.click("#sort-form button[type=submit]")
    page.wait_for_selector("#results:not([hidden])")
    page.screenshot(path=str(SHOTS / "01-urutkan-merge-sort.png"), full_page=False)

    # --- fitur 1: Insertion Sort worst case
    page.check("input[name=algo][value=insertion]")
    page.select_option("#scenario", "worst")
    page.click("#sort-form button[type=submit]")
    page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / "02-urutkan-insertion-worst.png"), full_page=False)

    # --- fitur 2: benchmark
    page.click("#tab-bench")
    page.fill("#sizes", "100, 200, 400, 600, 800, 1000")
    page.fill("#repeats", "15")
    page.click("#bench-run")
    page.wait_for_selector("#bench-results:not([hidden])", timeout=300000)
    page.wait_for_function("document.querySelector('#bench-run').disabled === false", timeout=300000)

    results = page.evaluate("window.__app.state.results")
    (RES / "benchmark-browser.json").write_text(json.dumps(results, indent=2), encoding="utf-8")

    for sc in ("best", "average", "worst"):
        save_canvas(page, f"#chart-{sc}", SHOTS / f"grafik-waktu-{sc}.png")
    page.locator(".charts").scroll_into_view_if_needed()
    page.screenshot(path=str(SHOTS / "03-benchmark-grafik.png"), full_page=False)

    # tampilan log + metrik perbandingan
    page.check("input[name=metric][value=comparisons]")
    for sc in ("best", "average", "worst"):
        save_canvas(page, f"#chart-{sc}", SHOTS / f"grafik-perbandingan-{sc}.png")
    page.check("input[name=metric][value=medianMs]")
    page.check("input[name=yscale][value=log]")
    for sc in ("best", "average", "worst"):
        save_canvas(page, f"#chart-{sc}", SHOTS / f"grafik-waktu-{sc}-log.png")
    page.check("input[name=yscale][value=linear]")

    page.locator("#growth-table").scroll_into_view_if_needed()
    page.screenshot(path=str(SHOTS / "04-benchmark-tabel.png"), full_page=False)
    b.close()
print("selesai")
