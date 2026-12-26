"""After npm run build and npm run duel: python3 tests/browser_duel.py CHROMIUM OUTPUT_DIR"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
url = 'http://127.0.0.1:4178/'
errors = []
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=sys.argv[1],args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    def client():
        page=browser.new_page(viewport={'width':1280,'height':760})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text[:240]) if m.type=='error' else None)
        page.goto(url)
        page.get_by_text('Đấu đôi 1v1',exact=False).click()
        page.get_by_text('Tạo phòng').wait_for()
        return page
    try:
        a,b=client(),client()
        a.get_by_text('Tạo phòng').click()
        code=a.locator('[data-room]').inner_text()
        b.get_by_label('Mã phòng').fill(code)
        b.get_by_text('Vào phòng').click()
        for page in [a,b]:
            page.locator('.duelShop button').first.click()
            page.get_by_text('Đã bán',exact=True).wait_for()
        a.reload()
        a.get_by_text('Đã bán',exact=True).wait_for()
        assert code in a.locator('header').inner_text()
        a.locator('.unit-hud').first.wait_for(state='attached')
        assert a.locator('.court-rim').bounding_box()['y']+a.locator('.court-rim').bounding_box()['height'] <= a.locator('footer').bounding_box()['y']
        a.screenshot(path=out/'duel-prep.jpg',quality=86)
        for page in [a,b]:
            page.get_by_text('Sẵn sàng').click()
        for page in [a,b]:
            page.locator('[data-phase="combat"]').wait_for()
            page.locator('.unit-hud').nth(3).wait_for(state='attached')
        a.screenshot(path=out/'duel-combat.jpg',quality=86)
        b.reload()
        b.locator('.duelHall header').wait_for()
        assert code in b.locator('header').inner_text()
        for page in [a,b]:
            page.get_by_text('Vòng 2',exact=False).wait_for(timeout=90000)
        assert a.locator('header b').first.inner_text().split('♥')[-1]==b.locator('header b').first.inner_text().split('♥')[-1]
        print('Two browser contexts: buy, reload, ready, combat, reload, round 2 OK')
    finally:
        for page in browser.contexts:
            print(page.pages[0].locator('body').inner_text()[:180])
        print(errors[:5])
        browser.close()
    assert not errors
