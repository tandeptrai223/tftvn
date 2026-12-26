"""python3 tests/browser_offline.py CHROMIUM OUTPUT_DIR HTML"""
from pathlib import Path
import sys, json
from playwright.sync_api import sync_playwright

out = Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=True)
url=Path(sys.argv[3]).resolve().as_uri()
errors, requests = [], []
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=sys.argv[1],args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':1366,'height':768},offline=True)
    page.set_default_timeout(20000)
    page.on('pageerror', lambda e:errors.append(str(e)[:250]))
    page.on('console', lambda m:errors.append(m.text[:320]) if m.type=='error' else None)
    page.on('request', lambda req:requests.append(req.url[:80]) if not req.url.startswith(('blob:','data:',url)) else None)
    def shot(name):
        page.screenshot(path=out/(name+'.jpg'),quality=86)
    try:
        page.goto(url)
        loc=page.locator
        loc('.palace-home').wait_for()
        for i,selector,n in [(1,'.kennel button',19),(2,'.places button',12),(3,'.rewards button',50),(4,'.lineups details',10)]:
            loc('nav button').nth(i).click()
            assert loc(selector).count()==n,(selector,loc(selector).count())
        loc('nav button').first.click()
        print('Pets, courts, pass, lineups OK',flush=True)
        page.get_by_text('Điện Thần Việt',exact=True).click()
        loc('#showcase-ong_ba_bi').wait_for(state='attached')
        tabs=loc('.sc3d-tabs button[id^=showcase-]')
        assert tabs.count()==60
        loc('#anim-cast').click()
        for i in range(30,60):
            tabs.nth(i).click()
            page.evaluate('()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))')
            assert 'active' in tabs.nth(i).get_attribute('class')
        loc('#showcase-phap_loi').click()
        for mode in ['idle','walk','attack','cast']:
            loc('#anim-'+mode).click()
        loc('input[aria-label="Xem từng nhịp tung chiêu"]').fill('1.2')
        shot('offline-gallery')
        loc('.showcase-modal .modal-close').click()
        print('All 30 selectable with cast; Pháp Lôi 4 modes OK',flush=True)
        loc('.palace-actions button').filter(has_text='Đấu thường').click()
        page.get_by_text('Vào trận',exact=True).click()
        loc('#btn-start-combat').wait_for()
        loc('.unit-hud').first.wait_for(state='attached')
        shot('offline-board')
        print('prep',loc('body').inner_text()[:180],flush=True)
        loc('#btn-start-combat').click()
        loc('#skip').wait_for()
        page.evaluate("""() => {
         let t=0;window.framesInCombat=[];
         const loop=n=>{if(!document.getElementById('skip'))return;
          if(t)framesInCombat.push(n-t);t=n;
          if(framesInCombat.length<40)requestAnimationFrame(loop)};
          requestAnimationFrame(loop)
        }""")
        page.wait_for_function('framesInCombat.length>=40||!document.querySelector("#skip")')
        times=page.evaluate('framesInCombat')
        print('Live rAF',len(times),round(1000*len(times)/sum(times),2) if times else None,flush=True)
        (out/'live-combat.json').write_text(json.dumps(times))
        shot('offline-fight')
        if loc('#skip').count():
            loc('#skip').click()
        loc('#skip').wait_for(state='detached')
        print('result',loc('body').inner_text()[:240],flush=True)
        page.goto(url+'?story=1#pve')
        loc('#btn-start-combat').wait_for()
        page.goto(url+'?thu=cho')
        loc('[data-orbit]').first.wait_for(state='attached')
        shot('offline-market')
        assert not page.evaluate('[...document.images].filter(x=>x.complete&&!x.naturalWidth).length')
    finally:
        print(loc('body').inner_text()[:200],errors[:4],requests[:5])
        shot('offline-last')
        browser.close()
    assert not errors and not requests
