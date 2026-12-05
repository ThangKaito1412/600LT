from playwright.sync_api import sync_playwright
import json
ns=[q['n'] for q in json.load(open('/tmp/all131.json'))]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':420,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/build/index.html#c8'); pg.wait_for_timeout(500)
    for i,n in enumerate(ns):
        pg.evaluate(f"location.hash='#c{n}'"); pg.reload(); pg.wait_for_timeout(250)
        t=pg.evaluate("document.querySelector('#qn').textContent")
        if t!=f'Câu {n}': errs.append(f'mismatch {n} {t}')
        if n in (99,584,170,206,301,489,559): pg.evaluate("window.__T(4)"); pg.wait_for_timeout(300); pg.locator('#view').screenshot(path=f'/tmp/s{n}.png')
    print('done',len(ns),'errors',errs[:8]); b.close()
