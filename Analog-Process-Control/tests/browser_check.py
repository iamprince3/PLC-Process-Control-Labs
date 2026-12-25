import os
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
def main():
 findings=[];errors=[]
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1440,'height':1050},device_scale_factor=1)
  page.on("pageerror",lambda e:errors.append(str(e)))
  page.goto((ROOT/'index.html').as_uri())
  def select(name):page.locator(f'[data-program="{name}"]').click()
  def scan(raw,start=False,stop=False,reset=False):
   page.locator('#raw').fill(str(raw))
   for tag,v in [('start',start),('stop',stop),('reset',reset)]:
    if page.locator('#'+tag).is_visible():page.locator('#'+tag).set_checked(v)
   page.locator('#scan').click()
   return page.evaluate('window.getSimulationEvidence()')
  def record(label,file,expected):
   s=page.evaluate('window.getSimulationEvidence()');actual={k:s['state'][k] for k in expected}
   assert actual==expected,(label,actual,expected)
   page.screenshot(path=str(ROOT/'screenshots'/file),full_page=True)
   findings.append({'label':label,'file':file,'expected':expected,'actual':actual,'pass':True,'scan':s['scans'],'program':s['program']})
  select('scaling');scan(750);record('750 count = 75°C','01_temperature_scaling.png',{'temperature':75,'valid':True})
  select('cooling');scan(290);scan(350);scan(340);scan(450);record('45°C alarm and cooling','02_temperature_cooling_alarm.png',{'temperature':45,'fan':True,'alarm':True})
  scan(399);scan(299);record('29.9°C cooling reset','03_cooling_reset.png',{'temperature':29.9,'fan':False,'alarm':False})
  select('tank');scan(200,True);scan(500);record('50% pump remains latched ON','04_tank_hysteresis.png',{'level':50,'run':True,'pump':True})
  scan(800);scan(900);record('90% high level warning, pump OFF','05_tank_high_warning.png',{'level':90,'warning':True,'pump':False})
  select('pressure');scan(100,True);scan(500);record('Nominal 5 bar, 12mA equivalent','06_pressure_normal.png',{'pressure':5,'current':12,'compressor':True,'highAlarm':False})
  scan(800);scan(700,True);record('High-pressure trip holds at 7 bar','07_pressure_alarm.png',{'pressure':7,'highAlarm':True,'compressor':False,'run':False})
  scan(699);record('Alarm cleared at 6.99 bar; no restart','08_pressure_recovery.png',{'pressure':6.99,'highAlarm':False,'compressor':False})
  page.set_viewport_size({'width':390,'height':844});page.locator('[data-program="scaling"]').click();scan(500);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  page.screenshot(path=str(ROOT/'screenshots'/'09_mobile.png'),full_page=True)
  findings.append({'label':'390px mobile layout no horizontal overflow','file':'09_mobile.png','pass':True})
  assert not errors,errors
  ver=browser.version;browser.close()
 (ROOT/'tests'/'browser_results.json').write_text(json.dumps({'engine':ver,'passed':len(findings),'failed':0,'page_errors':errors,'observations':findings},indent=2))
 print(f'{len(findings)} browser checks passed using Chromium {ver}; page errors {len(errors)}')
if __name__=='__main__':main()
