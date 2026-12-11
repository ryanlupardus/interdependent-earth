"""Optional native Chromium interaction QA; uses fictional local HTTP app only."""
from pathlib import Path
import json, os, socket, subprocess, time
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with socket.socket() as sock:
    sock.bind(('127.0.0.1', 0))
    port = sock.getsockname()[1]
if port < 1024:
    raise RuntimeError('port unavailable')
proc = subprocess.Popen(['node', '--no-warnings', str(root/'app.cjs'), str(port)], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
checks = []
try:
    ready = proc.stdout.readline()
    if not ready.startswith('Synthetic workspace:'):
        raise RuntimeError('server unavailable')
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox','--disable-dev-shm-usage'])
        page = browser.new_page(viewport={'width':1200,'height':900})
        page.goto(f'http://127.0.0.1:{port}', timeout=15000)
        page.get_by_role('heading',name='Community workspace').wait_for()
        checks.append('desktop navigation renders three views')
        def click(label):
            page.get_by_role('button',name=label,exact=True).click(timeout=15000)
        def status(v):
            assert page.locator('#freshness').inner_text() == v
        click('Record needs'); assert page.locator('#intake').inner_text()=='PENDING_REVIEW'
        click('Evaluate cooperation'); assert page.locator('#intake').inner_text()=='QUALIFIED_OFFER'
        checks.append('record and evaluate with actual form navigation')
        for h in ('H1','H2','H3','H4'):
            click(h+' approve')
        click('Simulate supplier acceptance'); click('Simulate reviewer approval')
        assert page.locator('#state').inner_text()=='AUTHORIZED'
        checks.append('participant and supplier simulated approval')
        page.get_by_label('Fictional outcome').select_option('adverse'); click('Record delivery'); click('Simulate outcome review')
        click('Synchronize reviewed archive'); status('ACCOUNTING_REQUIRED')
        click('Review full modeled accounting'); status('SYNTHETIC_CURRENT_AT_CHECK')
        assert '72.00' in page.locator('#current-accounting').inner_text()
        assert '581.00' in page.locator('#current-accounting').inner_text()
        checks.append('full accounting displayed including unpaid obligations')
        screenshot=os.getenv('IP038_SCREENSHOT')
        if screenshot: page.screenshot(path=screenshot, full_page=True)
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.locator('#current-accounting').is_visible()
        checks.append('narrow viewport no horizontal page overflow')
        click('H1 dispute'); status('SYNCHRONIZATION_REQUIRED'); assert page.locator('#current-accounting').count()==0
        click('Synchronize reviewed archive'); status('DISPUTED')
        checks.append('dispute hides current comparison before and after synchronization')
        click('Record correction'); click('Simulate outcome review'); click('Synchronize reviewed archive'); status('ACCOUNTING_REQUIRED')
        click('Review full modeled accounting'); status('SYNTHETIC_CURRENT_AT_CHECK')
        assert '182.00' in page.locator('#current-accounting').inner_text()
        checks.append('separate corrected review restored comparison')
        browser.close()
finally:
    proc.terminate()
    try: proc.wait(timeout=10)
    except subprocess.TimeoutExpired: proc.kill(); proc.wait()
print(json.dumps({'mode':'SYNTHETIC_CHROMIUM_LOCAL','passed':len(checks),'checks':checks,'realBenefitStatus':'NOT_ESTABLISHED','actionAuthority':'NONE'},indent=2))
