"""Headless Chromium tests against the actual loopback demo; no external web."""
import json, os, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
HERE = Path(__file__).parent
checks = []
def check(name, cond):
    assert cond, name
    checks.append(name)
def launch():
    proc = subprocess.Popen(['node','--no-warnings',str(HERE/'app.cjs')], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    url = proc.stdout.readline().strip()
    assert url.startswith('http://127.0.0.1:'), url
    return proc,url
def stop(proc):
    proc.terminate()
    try:
        proc.communicate(timeout=10)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.communicate()
def click(page, label):
    page.get_by_role('button', name=label, exact=True).click()
def state(page):
    return page.locator('#state').inner_text()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    proc,url=launch()
    try:
        page=browser.new_page(viewport={'width':1200,'height':900})
        page.goto(url)
        check('initial fictional disclaimer and editable quantities', 'Do not enter real data' in page.locator('body').inner_text() and page.locator('input[name=q0]').input_value()=='5')
        click(page,'Create fictional group offer')
        check('offer rendered with projected difference', state(page)=='OFFER' and '182.00' in page.locator('body').inner_text())
        check('supplier and reviewer actions hidden before approvals', page.get_by_role('button', name='Simulate supplier acceptance').count()==0 and page.get_by_role('button',name='Simulate reviewer authorization').count()==0)
        for a in ['H1','H2','H3','H4']: click(page,'Approve '+a)
        click(page,'Simulate supplier acceptance')
        click(page,'Simulate reviewer authorization')
        check('authorized after four choices and supplier acceptance',state(page)=='AUTHORIZED')
        click(page,'Record simulated outcome')
        check('observation cannot report accepted result yet',state(page)=='OBSERVED' and page.get_by_text('Not yet reviewed.',exact=False).count()==1)
        click(page,'Simulate reviewer acceptance')
        check('reviewed cost difference, loss and unpaid invoice rendered',state(page)=='REVIEWED' and '152.00' in page.locator('body').inner_text() and 'At least one household incurred a loss' in page.locator('body').inner_text() and page.locator('td.loss').count()==1 and '76.0 additional minutes' in page.locator('body').inner_text())
        page.screenshot(path='/tmp/ip021-reviewed.png',full_page=True)
        response=page.request.get(url+'/export'); packet=response.json()
        check('portable export returned with four journal events and signed choices',response.ok and len(packet['snapshot']['rows'])==4 and len(packet['choices'])==4 and 'PRIVATE KEY' not in response.text())
        click(page,'Challenge H1')
        check('dispute removes reviewed outcome from interface',state(page)=='DISPUTED' and page.get_by_role('heading',name='5. Reviewed outcome').count()==0)
        click(page,'Record correction')
        check('corrected observation requires review',state(page)=='OBSERVED')
        click(page,'Simulate reviewer acceptance')
        check('correction renders revised difference and retains seven events',state(page)=='REVIEWED' and page.locator('td.loss').count()==0 and len(page.request.get(url+'/export').json()['snapshot']['rows'])==7)
        check('cross-origin post rejected',page.request.post(url+'/action',data='action=start',headers={'Origin':'http://example.invalid','Content-Type':'application/x-www-form-urlencoded'}).status==403)
        page.close()
    finally: stop(proc)
    proc,url=launch()
    try:
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        page.goto(url)
        click(page,'Create fictional group offer');click(page,'Decline H1')
        check('mobile decline cancels and hides authorization',state(page)=='DECLINED' and page.get_by_role('button',name='Simulate reviewer authorization').count()==0)
        check('mobile page stays within viewport',page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        page.screenshot(path='/tmp/ip021-mobile.png',full_page=True)
        page.close()
    finally: stop(proc)
    browser.close()
print(json.dumps({'browser':'Chromium','passed':len(checks),'checks':checks,'humanUsability':'NOT_TESTED','realBenefitStatus':'NOT_ESTABLISHED'},indent=2))
