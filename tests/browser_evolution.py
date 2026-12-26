"""Run against a production build with python3 tests/browser_evolution.py CHROMIUM URL OUTPUT."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

out = Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=sys.argv[1], args=[
        '--enable-unsafe-swiftshader', '--use-angle=swiftshader'
    ])
    page = browser.new_page(viewport={'width':1366,'height':768})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(sys.argv[2])
    loc = page.locator

    def nav(i):
        loc('header nav button').nth(i).click()

    def snap(name):
        page.wait_for_timeout(450)
        page.screenshot(path=out / (name+'.jpg'), quality=92)
        print(name, flush=True)

    def balance(amount):
        assert loc('header button').last.inner_text().strip() == f'{amount} Tinh Hoa'

    nav(1)
    loc('.form-view button').last.click()
    balance(0)
    assert 'XEM THỬ' in loc('.form-view').inner_text()
    # Seed only this isolated browser context, then earn both upgrades through the pass.
    page.evaluate("""localStorage.setItem('son-thuy:hoi-lang-v2',JSON.stringify({xp:1300,essence:0}))""")
    page.reload()
    nav(3)
    loc('.passActions button').first.click()
    balance(1410)
    for tab, selector, name, amounts in [
        (1, '.kennel', 'fox', [1310,1110]),
        (2, '.places', 'hue', [960,660])
    ]:
        nav(tab)
        loc(selector+' button').nth(5).click()
        snap(name+'1')
        for tier, amount in enumerate(amounts,2):
            loc('.passActions .claim').click()
            balance(amount)
            snap(name+str(tier))
        assert loc('.mastered').is_visible()
    page.reload()
    balance(660)
    for tab in [1,2]:
        nav(tab)
        assert 'DẠNG 3' in loc('.palace-panel small').first.inner_text()
    nav(0)
    loc('.palace-actions button').first.click()
    page.get_by_text('Vào trận',exact=True).click()
    loc('.unit-hud').first.wait_for(state='attached')
    assert loc('.pet-picker').get_attribute('data-form') == '3'
    assert 'Đại Nội Huế · 3★' in loc('.courtOptions option:checked').inner_text()
    snap('ingame')
    assert not errors, errors
    browser.close()
