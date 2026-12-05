import sys
from playwright.sync_api import sync_playwright
args=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':420,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    for a in args:
        n,t=a.split('@')
        pg.goto(f'file:///home/claude/build/index.html#c{n}'); pg.reload(); pg.wait_for_timeout(800)
        pg.evaluate(f"window.__T({t})"); pg.wait_for_timeout(500)
        pg.locator('#view').screenshot(path=f'/tmp/s{n}.png')
    print('errors',errs[:5]); b.close()
