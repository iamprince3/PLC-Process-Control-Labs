"""Dual-loop process station: deterministic fixed-cycle PLC-style process simulation (not a native CODESYS runtime)."""
from dataclasses import dataclass
from math import isfinite
import threading

DT=1.0
def clamp(x,lo=0.0,hi=100.0): return max(lo,min(hi,x))

@dataclass
class PID:
    kp:float; ki:float; kd:float
    i:float=0.0; previous_pv:float|None=None
    def reset(self):
        self.i=0.0;self.previous_pv=None
    def calculate(self,sp,pv,dt=DT):
        if not (isfinite(sp) and isfinite(pv) and isfinite(dt) and dt>0): raise ValueError("invalid PID input")
        e=sp-pv
        derivative=0.0 if self.previous_pv is None else -(pv-self.previous_pv)/dt
        p=self.kp*e;d=self.kd*derivative
        cand=self.i+self.ki*e*dt
        u=p+cand+d
        # Conditional integration; prevent an error that drives saturation from accumulating.
        if 0<=u<=100 or (u>100 and e<0) or (u<0 and e>0):
            self.i=cand
        self.previous_pv=pv
        return clamp(p+self.i+d)

class Simulator:
    """No physical I/O. Two independently controlled virtual process loops."""
    def __init__(self):
        self.lock=threading.RLock()
        self.reset()
    def reset(self):
        with self.lock:
            self.temp=22.;self.level=25.;self.temp_sp=45.;self.level_sp=50.
            self.temp_load=0.;self.level_load=.4
            self.heater=self.pump=0.;self.running=False;self.alarm=False;self.sensor_fault=False
            self.t=0.;self.pid_temp=PID(3.5,.17,2.0);self.pid_level=PID(4.,.16,1.5)
            self.history=[];self.events=[];self.record()
    def record(self):
        row=dict(t=self.t,temp=self.temp,level=self.level,temp_sp=self.temp_sp,level_sp=self.level_sp,
                 heater=self.heater,pump=self.pump,running=self.running,alarm=self.alarm)
        self.history.append(row)
        if len(self.history)>1500:self.history.pop(0)
    def command(self,value):
        with self.lock:
            if value==0:
                self.running=False;self.heater=self.pump=0.;self.pid_temp.reset();self.pid_level.reset()
                self.events.append([self.t,"STOP: outputs zero"])
            elif value==1:
                if self.alarm or self.sensor_fault:raise ValueError("START inhibited: alarm or sensor fault")
                self.running=True;self.events.append([self.t,"START"])
            elif value==2:
                if self.running:raise ValueError("STOP before RESET")
                if self.sensor_fault or self.temp>=60 or self.level>=85:raise ValueError("unsafe reset")
                self.reset();self.events.append([self.t,"RESET"])
            else:raise ValueError("unsupported command")
            self.record()
    def settings(self,**d):
        with self.lock:
            limits={"temp_sp":(30,60),"level_sp":(30,75),"temp_load":(0,10),"level_load":(0,2)}
            for key,value in d.items():
                if key not in limits:raise ValueError("unsupported setting")
                lo,hi=limits[key]
                if isinstance(value,bool) or not isinstance(value,(int,float)) or not isfinite(value) or not lo<=value<=hi:raise ValueError(f"{key}: outside range")
            for key,value in d.items(): setattr(self,key,float(value))
    def inject_fault(self,value):
        with self.lock:
            self.sensor_fault=bool(value)
            self._interlock()
            self.record()
    def _interlock(self):
        if self.sensor_fault or self.temp>=65 or self.level>=90:
            if not self.alarm:self.events.append([self.t,"ALARM latched; both outputs disabled"])
            self.alarm=True;self.running=False;self.heater=self.pump=0.;self.pid_temp.reset();self.pid_level.reset()
    def advance(self,n=1):
        if type(n) is not int or not 1<=n<=600:raise ValueError("scan count must be 1..600")
        with self.lock:
            for _ in range(n):
                self._interlock()
                if self.running and not self.alarm:
                    self.heater=self.pid_temp.calculate(self.temp_sp,self.temp)
                    self.pump=self.pid_level.calculate(self.level_sp,self.level)
                else:
                    self.heater=self.pump=0.
                # Model thermal mass: dT/dt=(Tamb+K*u - T - thermal load)/tau.
                self.temp=clamp(self.temp+(22.+0.65*self.heater-self.temp-self.temp_load)/35.,0.,100.)
                # Model tank: inlet proportional to pump output; drain proportional to level plus disturbance.
                self.level=clamp(self.level+0.12*self.pump-0.10*self.level-self.level_load)
                self.t+=DT
                self._interlock()
                self.record()
    def snapshot(self):
        with self.lock:
            return dict(self.history[-1],sensor_fault=self.sensor_fault,temp_load=self.temp_load,
                        level_load=self.level_load,history=list(self.history[-600:]),events=list(self.events[-30:]))
    def registers(self):
        with self.lock:
            # HR0..7 (zero-based): PV, PV, output, output, SP, SP, command/status, alarm.
            return [round(x*10) for x in (self.temp,self.level,self.heater,self.pump,self.temp_sp,self.level_sp)]+[int(self.running),int(self.alarm)]
