"""Actual headless Chromium interaction, screenshots and evidence. Optional test dependency: playwright."""
import json, subprocess, sys, time, re, os, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent; E=ROOT.parent/'evidence'
proc=subprocess.Popen([sys.executable,str(ROOT/'app.py'),'--http-port','0','--modbus-port','0'],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
cases=[]
def record(id,scenario,expected,actual,ok):
    cases.append(dict(id=id,scenario=scenario,expected=expected,actual=actual,status="PASS" if ok else "FAIL"))
    assert ok,actual
try:
    line=proc.stdout.readline().strip()
    print(line)
    url=re.search(r'http://127\.0\.0\.1:\d+/',line).group()
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
        page=browser.new_page(viewport={"width":1440,"height":1120},device_scale_factor=1)
        errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url);page.wait_for_selector('#port')
        page.wait_for_function("document.querySelector('#port').textContent.startsWith('127.')")
        page.screenshot(path=str(E/'HMI_01_Initial.png'),full_page=True)
        def click(id,selector=None,txt=None):
            page.click('#'+id)
            if selector and txt:page.wait_for_function("(arg)=>document.querySelector(arg[0]).textContent.includes(arg[1])",arg=[selector,txt])
            page.wait_for_timeout(200)
        click('start','#runbadge','RUNNING')
        record("HMI-01","START button","RUNNING status","RUNNING",page.locator('#runbadge').inner_text()=="RUNNING")
        for i in range(5):click('advance','#time',str((i+1)*60))
        d=json.load(urllib.request.urlopen(url+'api/state'));record("HMI-02","Five 60 s steps","PV close to temperature and level SP",f"{d['temp']:.3f} C, {d['level']:.3f}%, outputs {d['heater']:.2f}/{d['pump']:.2f}%",abs(d['temp']-45)<.5 and abs(d['level']-50)<.5)
        click('read');page.wait_for_selector('#regs .reg');page.screenshot(path=str(E/'HMI_02_PID_Running_Modbus_Read.png'),full_page=True)
        record("HMI-03","FC03 read button","8 actual registers appear",str(page.locator('#regs .reg').count()),page.locator('#regs .reg').count()==8)
        click('mbstop','#runbadge','STOPPED')
        record("HMI-04","FC06 stop command","RUN stopped, outputs zero",page.locator('#heater').inner_text()+" / "+page.locator('#pump').inner_text(),page.locator('#heater').inner_text()=='0.0%' and page.locator('#pump').inner_text()=='0.0%')
        page.screenshot(path=str(E/'HMI_03_Modbus_Stop.png'),full_page=True)
        click('mbstart','#runbadge','RUNNING');click('advance');click('fault','#alarm','ALARM LATCHED')
        record("HMI-05","Sensor fault button","Alarm latched, stop and outputs zero",page.locator('#alarm').inner_text(),page.locator('#runbadge').inner_text()=="STOPPED" and page.locator('#heater').inner_text()=="0.0%" and page.locator('#pump').inner_text()=="0.0%")
        page.screenshot(path=str(E/'HMI_04_Fault_Interlock.png'),full_page=True)
        click('start');record("HMI-06","Start with alarm","Blocked",page.locator('#message').inner_text(),"inhibited" in page.locator('#message').inner_text())
        click('clear');click('reset','#alarm','Alarm clear')
        record("HMI-07","Clear fault then RESET","Alarm clear, initial PVs restored",page.locator('#temp').inner_text()+" / "+page.locator('#level').inner_text(),page.locator('#temp').inner_text()=="22.0" and page.locator('#level').inner_text()=="25.0")
        page.screenshot(path=str(E/'HMI_05_Reset.png'),full_page=True)
        page.goto(url+'code');page.screenshot(path=str(E/'PLC_ST_Source_Viewer.png'),full_page=False)
        record("HMI-08","Browser exception check","No uncaught page errors",str(errors),not errors)
        browser.close()
finally:
    proc.terminate()
    try:proc.wait(5)
    except subprocess.TimeoutExpired:proc.kill()
    (E/'browser_tests.json').write_text(json.dumps(cases,indent=2))
    print("Browser cases",len(cases),"PASS",sum(x['status']=="PASS" for x in cases))
