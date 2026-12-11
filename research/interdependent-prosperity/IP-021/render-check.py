"""Static visual QA only: consume HTML emitted by http-test.cjs; no navigation."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(sys.argv[1]); results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    for name,width,height,expected in [('reviewed',1200,900,'REVIEWED'),('declined',390,844,'DECLINED')]:
        page=browser.new_page(viewport={'width':width,'height':height})
        page.set_content((root/(name+'.html')).read_text())
        assert page.locator('#state').inner_text()==expected
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        page.screenshot(path=str(root/(name+'.png')),full_page=True)
        results.append({'state':expected,'width':width,'pageOverflow':False})
        page.close()
    browser.close()
print(json.dumps({'staticRenders':results,'browserNavigation':'BLOCKED_BY_ADMINISTRATOR','humanUsability':'NOT_TESTED'},indent=2))
