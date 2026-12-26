"""With Vite running, bake the 30 festival shop portraits from production rigs."""
import sys, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=sys.argv[1], args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width':1000,'height':720})
    page.on('pageerror', lambda error: print(error,flush=True))
    page.goto(sys.argv[2].rstrip('/')+'/scripts/portraits.html')
    page.wait_for_selector('canvas:nth-of-type(30)')
    page.screenshot(path=sys.argv[3])
    if '--write' in sys.argv:
        for name, url in page.locator('canvas').evaluate_all("nodes=>nodes.map(c=>[c.id,c.toDataURL('image/jpeg',.92)])"):
            path = root/'public/assets/toon'/(name+'.jpg')
            assert path.is_file() and path.parent == root/'public/assets/toon'
            path.write_bytes(base64.b64decode(url.split(',')[1]))
    browser.close()
