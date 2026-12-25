from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright
base=Path(__file__).parent
out=base/'evidence';out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as p:
    path=os.environ.get('CHROMIUM_EXECUTABLE'); b=p.chromium.launch(**({'executable_path':path} if path else {}),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
    errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto((base/'index.html').resolve().as_uri())
    def get(k): return page.evaluate('k=>sim.snapshot()[k]',k)
    def click(k):page.locator('#'+k).click()
    def check(name,actual,expected):
        results.append({'name':name,'actual':actual,'expected':expected,'status':'PASS' if actual==expected else 'FAIL'})
    def shot(n):page.screenshot(path=str(out/n),full_page=True)
    check('Initial state',get('Run'),False);shot('01_idle.png')
    click('Start');check('START drives M1',get('M1'),True);click('Metal');click('Object');check('Detected object switches M1/M2',[get('M1'),get('M2'),get('Diverter')],[False,True,True]);shot('02_metal_sort.png')
    click('Object');click('advance');check('Completed metal count',get('MetalC.CV'),1)
    for metal in [False,True,False,True]:
        if get('Metal')!=metal:click('Metal')
        click('Object');click('Object');click('advance')
    check('Lot completion',[get('Total.CV'),get('MetalC.CV'),get('NonmetalC.CV'),get('Run')],[5,3,2,False]);shot('03_lot_complete.png')
    click('Reset');click('Start');click('Jam');check('Jam stops motors and latches fault',[get('M1'),get('M2'),get('Fault')],[False,False,True]);shot('04_jam_fault.png')
    click('Jam');click('Reset');click('Auto');click('Start');click('Jog');check('Manual jog',[get('M1'),get('M2'),get('Total.CV')],[True,False,0]);shot('05_manual.png')
    click('Stop');click('Auto');click('Start');click('Object');click('ladderTab')
    for i in range(6):
        click('group'+str(i));shot(f'ladder_group_{i+1}.png')
    check('All rung definitions shown in monitor',page.locator('.ladder-rung').count(),5)
    check('No runtime JavaScript errors',len(errors),0)
    b.close()
summary={'executed':len(results),'passed':sum(x['status']=='PASS' for x in results),'failed':sum(x['status']=='FAIL' for x in results),'tests':results}
(out/'browser-results.json').write_text(json.dumps(summary,indent=2))
print(json.dumps(summary,indent=2))
if summary['failed']:raise SystemExit(1)
