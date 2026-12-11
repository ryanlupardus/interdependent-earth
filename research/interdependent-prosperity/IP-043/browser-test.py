"""Synthetic graphical smoke test; no real input. Chromium policy is not bypassed."""
import json, os, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, Error
ROOT = Path(__file__).resolve().parent
port = 18743
url = f'http://127.0.0.1:{port}'
proc = subprocess.Popen(['node', '--no-warnings', str(ROOT/'app.cjs'), str(port)], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
checks = []
try:
    for _ in range(100):
        if proc.poll() is not None:
            raise RuntimeError('local server exited')
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if b'IP-043' in r.read():
                    break
        except OSError:
            time.sleep(.1)
    else:
        raise RuntimeError('local server unavailable')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox', '--disable-dev-shm-usage'])
        page = browser.new_page(viewport={'width': 1200, 'height': 900})
        try:
            page.goto(url, timeout=15000)
        except Error as e:
            if 'ERR_BLOCKED_BY_ADMINISTRATOR' not in str(e):
                raise
            print(json.dumps({'status':'BLOCKED_BY_BROWSER_POLICY','checks':checks,'reason':'ERR_BLOCKED_BY_ADMINISTRATOR'}, indent=2))
        else:
            assert page.get_by_role('heading', name='Community participation workspace').is_visible()
            checks.append('actual localhost navigation')
            page.get_by_role('link', name='Prefill fictional quote').click()
            assert page.locator('[name="g0_unit"]').input_value() == '55.00'
            checks.append('quote prefill without submission')
            page.get_by_role('button', name='Record new input version').click(timeout=30000)
            assert page.get_by_text('INTAKE_RECORDED', exact=True).is_visible()
            page.get_by_role('button', name='Evaluate recorded inputs').click(timeout=30000)
            assert page.get_by_text('Quoted difference INR 182.00', exact=False).is_visible()
            checks.append('actual form submission and separate evaluation')
            for width in (1200, 390):
                page.set_viewport_size({'width':width,'height':900})
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                checks.append(f'no document overflow at {width}px')
            print(json.dumps({'status':'GRAPHICAL_SMOKE_PASSED','checks':checks}, indent=2))
        finally:
            browser.close()
finally:
    proc.terminate()
    try:
        proc.wait(timeout=10)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait()
