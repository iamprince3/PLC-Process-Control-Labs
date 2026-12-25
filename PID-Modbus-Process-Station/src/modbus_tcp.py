"""Minimal standards-aligned local Modbus TCP training transport for FC03/FC06; no external network."""
import socket, socketserver, struct, threading

def recv_exact(sock,n):
    buf=b''
    while len(buf)<n:
        packet=sock.recv(n-len(buf))
        if not packet: raise EOFError("peer closed")
        buf+=packet
    return buf

class ModbusError(ValueError):
    pass
class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address=True
    daemon_threads=True
    def __init__(self, simulator,port=0):
        self.sim=simulator;self.trace=[];self.trace_lock=threading.Lock()
        super().__init__(("127.0.0.1",port),Handler)
    def save(self,req,res,client):
        with self.trace_lock:
            self.trace.append({"request":req.hex(' ').upper(),"response":res.hex(' ').upper(),"peer":f"{client[0]}:{client[1]}"})
            self.trace=self.trace[-100:]
class Handler(socketserver.BaseRequestHandler):
    def handle(self):
        self.request.settimeout(4)
        try:
            while True:
                hdr=recv_exact(self.request,7)
                tid,pid,leng,uid=struct.unpack(">HHHB",hdr)
                if pid!=0 or not 2<=leng<=254: return
                pdu=recv_exact(self.request,leng-1)
                func=pdu[0]
                res=self.dispatch(func,pdu,uid)
                mbap=struct.pack(">HHHB",tid,0,len(res)+1,uid)+res
                self.request.sendall(mbap)
                self.server.save(hdr+pdu,mbap,self.client_address)
        except (EOFError,OSError,struct.error): return
    def dispatch(self,func,pdu,uid):
        def error(code):return bytes([func|128,code])
        if uid!=1:return error(11)
        if func not in (3,6):return error(1)
        if len(pdu)!=5:return error(3)
        addr,num=struct.unpack(">HH",pdu[1:])
        if func==3:
            if not 1<=num<=125:return error(3)
            regs=self.server.sim.registers()
            if addr+num>len(regs):return error(2)
            values=regs[addr:addr+num]
            return bytes([3,len(values)*2])+struct.pack(">"+("H"*len(values)),*values)
        if addr not in (4,5,6):return error(2)
        try:
            if addr in (4,5):
                self.server.sim.settings(**{("temp_sp" if addr==4 else "level_sp"):num/10})
            else:self.server.sim.command(num)
        except ValueError:return error(3)
        return pdu

class Client:
    def __init__(self,port,unit=1):
        self.port=port;self.unit=unit;self.tid=0;self.trace=[]
    def exchange(self,pdu):
        self.tid=(self.tid+1)%65536
        req=struct.pack(">HHHB",self.tid,0,len(pdu)+1,self.unit)+pdu
        with socket.create_connection(("127.0.0.1",self.port),timeout=4) as sock:
            sock.sendall(req)
            hdr=recv_exact(sock,7)
            tid,pid,leng,uid=struct.unpack(">HHHB",hdr)
            if (tid,pid,uid)!=(self.tid,0,self.unit) or not 2<=leng<=254:raise ModbusError("Invalid MBAP response")
            res=recv_exact(sock,leng-1)
        self.trace.append({"request":req.hex(' ').upper(),"response":(hdr+res).hex(' ').upper()})
        if res[0]==(pdu[0]|128):raise ModbusError(f"Exception code {res[1]}")
        if res[0]!=pdu[0]:raise ModbusError("invalid function response")
        return res
    def read(self,addr,count):
        res=self.exchange(struct.pack(">BHH",3,addr,count))
        if len(res)!=2+2*count or res[1]!=count*2:raise ModbusError("invalid register response")
        return list(struct.unpack(">"+("H"*count),res[2:]))
    def write(self,addr,value):
        pdu=struct.pack(">BHH",6,addr,value)
        if self.exchange(pdu)!=pdu:raise ModbusError("write echo mismatch")
        return True

def start(sim,port=0):
    server=Server(sim,port)
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    return server,thread
