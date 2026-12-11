"""Render actual synthetic app output without navigating to localhost.
Not browser form interaction qualification. Requires Playwright and Chromium.
"""
import json, os, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
script="""const a=require('./app.cjs'),s=a.create();try{const act=(n,args={})=>s.act(n,args,s.view().revision);act('intent',{quantities:[5,10,15,20]});act('evaluate');for(const actor of ['H1','H2','H3','H4'])act('approve',{actor});act('supplier');act('authorize');act('observe',{profile:'adverse'});act('accept');act('sync');act('account');process.stdout.write(a.render(s.view(),'static-preview-not-a-token'));}finally{s.close()}"""
html=subprocess.check_output(['node','--no-warnings','-e',script],cwd=root,text=True)
checks=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    for width,height in ((1200,900),(390,844)):
        page=browser.new_page(viewport={'width':width,'height':height})
        page.set_content(html)
        assert page.locator('#current-accounting').is_visible()
        assert page.locator('#freshness').inner_text()=='SYNTHETIC_CURRENT_AT_CHECK'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert '581.00' in page.locator('#current-accounting').inner_text()
        checks.append(f'{width}px static actual-render layout and accounting text')
        if width==1200 and os.getenv('IP038_SCREENSHOT'):
            page.screenshot(path=os.environ['IP038_SCREENSHOT'],full_page=True)
        page.close()
    browser.close()
print(json.dumps({'mode':'STATIC_RENDER_ONLY','passed':len(checks),'checks':checks,'navigation':'NOT_TESTED_BY_STATIC_RENDER','realBenefitStatus':'NOT_ESTABLISHED'},indent=2))
