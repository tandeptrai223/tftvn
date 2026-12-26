"""Run against a local Vite dev server with Python Playwright and Chromium."""
import argparse
import json
from math import ceil
from pathlib import Path
from statistics import mean
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--base', default='http://127.0.0.1:5173')
parser.add_argument('--out', type=Path, required=True)
parser.add_argument('--chromium')
parser.add_argument('--repeat', type=int, default=1)
args = parser.parse_args()
args.out.mkdir(exist_ok=True, parents=True)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chromium, headless=True,
        args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    for run in range(args.repeat):
        for count in [0, 6, 18]:
            page = browser.new_page(viewport={'width': 960, 'height': 540}, device_scale_factor=1)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(args.base + '/') else route.abort())
            page.goto(f'{args.base}/tests/arena-lab.html?casts={count}')
            try:
                page.wait_for_function('window.arenaResult !== undefined', timeout=240000)
            finally:
                page.screenshot(path=args.out/f'{run}-{count}.jpg', quality=92)
                if errors:
                    print(errors[:4], flush=True)
            assert not errors, errors[:4]
            result = page.evaluate('window.arenaResult')
            result['browser'] = browser.version
            x = sorted(result['samples'])
            assert len(x) == 96 and min(x) > 0
            result.update(fps=round(1000/mean(x),2),p50=x[47],p95=x[ceil(.95*len(x))-1])
            (args.out/f'{run}-{count}.json').write_text(json.dumps(result,indent=2))
            print(run,count,result['resolution'],result['browser'],result['renderer'],
                  result['fps'],round(result['p50'],1),round(result['p95'],1),flush=True)
            page.close()
    browser.close()
