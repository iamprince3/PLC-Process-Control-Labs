"""Regression and evidence capture through the real Chromium UI."""
from pathlib import Path
import os, functools, http.server, threading
from playwright.sync_api import sync_playwright, expect
base=Path(__file__).resolve().parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=base)) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as w:
        browser=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1600,'height':1000})
        errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
        url='http://127.0.0.1:'+str(server.server_port)
        page.goto(url)
        def click(id):page.locator('#'+id).click()
        def toggle(id):click('in-'+id)
        def pulse(id):toggle(id);toggle(id)
        def out(id,v):expect(page.locator('#out-'+id)).to_have_text(v)
        def dest(id):page.screenshot(path=base/'evidence'/(id+'.png'),full_page=True)
        click('T1');pulse('Start');out('Run','ON');dest('T1');pulse('Stop');out('Run','OFF')
        click('T2');pulse('Start1');pulse('Start2');out('M1','ON');out('M2','OFF');dest('T2')
        click('T3');pulse('Fwd');pulse('Rev');out('KF','ON');out('KR','OFF');pulse('Stop');pulse('Rev');out('KF','OFF');out('KR','ON');dest('T3')
        click('T4');pulse('Start');out('Motor','ON');toggle('Sensor');out('Motor','OFF');out('Processing','ON');dest('T4')
        click('five');toggle('Sensor')
        for n in range(4):toggle('Sensor');click('five');toggle('Sensor')
        out('Motor','OFF');out('Done','ON');expect(page.locator('#instruments')).to_contain_text('5 / 5 items');dest('T4-extra')
        click('T5');pulse('Start');out('Pump','ON');toggle('LowWet');out('Pump','ON');dest('T5')
        toggle('HighWet');out('Pump','OFF');toggle('LowWet');out('Alarm','ON');out('Pump','OFF');dest('T5-extra')
        mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,device_scale_factor=1,has_touch=True)
        mobile.goto(url);mobile.locator('#T5').click();mobile.locator('#in-Start').tap();expect(mobile.locator('#out-Pump')).to_have_text('ON')
        width=mobile.evaluate('({w: document.documentElement.scrollWidth, vw: innerWidth})')
        assert width['w']<=width['vw'],width
        assert not errors,errors
        print(f'Chromium {browser.version}: all five scenarios exercised; 7 genuine captures; 390 px mobile overflow check passed; 0 page errors.')
        browser.close()
    server.shutdown()
