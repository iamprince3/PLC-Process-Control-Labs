"""Loopback-only HMI. This Python program is the runnable compatible PLC-style simulator."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json, argparse, html, threading
from plc_sim import Simulator
from modbus_tcp import Client, start, ModbusError

ROOT=Path(__file__).resolve().parent
def run(http_port=0,modbus_port=0):
    sim=Simulator();mb,thread=start(sim,modbus_port);client=Client(mb.server_address[1]);client_lock=threading.Lock()
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*a):pass
        def result(self,data,status=200):
            raw=json.dumps(data,allow_nan=False).encode();self.send_response(status);self.send_header("Content-Type","application/json");self.send_header("Cache-Control","no-store");self.send_header("Content-Length",str(len(raw)));self.end_headers();self.wfile.write(raw)
        def page(self,s):
            raw=s.encode();self.send_response(200);self.send_header("Content-Type","text/html; charset=utf-8");self.send_header("Content-Length",str(len(raw)));self.end_headers();self.wfile.write(raw)
        def do_GET(self):
            if self.path=="/":return self.page((ROOT/"hmi.html").read_text())
            if self.path=="/code":
                content=html.escape((ROOT/"FB_PID.st").read_text()+"\n\n"+(ROOT/"PLC_PRG.st").read_text())
                return self.page("<html><head><meta charset=utf-8><title>PLC ST source</title><style>body{background:#f4f7f9;margin:32px;color:#16384b;font-family:Arial}h1{font-size:24px}pre{line-height:1.45;background:white;padding:24px;border-left:5px solid #087f83;font-size:14px}</style></head><body><h1>Process Control | IEC Structured Text reference</h1><p>Source file excerpt - not a CODESYS IDE capture. Actual execution uses the included Python equivalent.</p><pre>"+content+"</pre></body></html>")
            if self.path=="/api/state":return self.result(sim.snapshot()|{"modbus_port":mb.server_address[1],"trace":list(mb.trace[-8:])})
            return self.result({"error":"not found"},404)
        def do_POST(self):
            if self.path!="/api/action":return self.result({"error":"not found"},404)
            try:
                if int(self.headers.get("Content-Length","0"))>4096:raise ValueError("request too large")
                x=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                action=x["action"]
                if action=="command":sim.command(x["value"])
                elif action=="advance":sim.advance(x["value"])
                elif action=="settings":sim.settings(**x["value"])
                elif action=="fault":sim.inject_fault(x["value"])
                elif action in ("mb_read","mb_write"):
                    with client_lock:
                        if action=="mb_read":values=client.read(0,8);return self.result({"registers":values,"state":sim.snapshot()})
                        client.write(x["address"],x["value"])
                else:raise ValueError("unsupported action")
                return self.result(sim.snapshot())
            except (ValueError,KeyError,TypeError,ModbusError) as e:return self.result({"error":str(e)},400)
    http=ThreadingHTTPServer(("127.0.0.1",http_port),Handler)
    print(f"HMI http://127.0.0.1:{http.server_address[1]}/ ; Modbus TCP 127.0.0.1:{mb.server_address[1]}",flush=True)
    try:http.serve_forever()
    finally:mb.shutdown();mb.server_close();thread.join(2);http.server_close()
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--http-port",type=int,default=8855);p.add_argument("--modbus-port",type=int,default=15025);a=p.parse_args();run(a.http_port,a.modbus_port)
