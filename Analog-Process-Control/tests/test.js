'use strict';
const P=require('../plc.js'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const suites=[
 {name:'scaling',cases:[
 [0,{temperature:0,valid:true,sensorFault:false},'Zero endpoint'],[250,{temperature:25},'Quarter scale'],[500,{temperature:50},'Mid-scale'],[750,{temperature:75},'Three-quarter scale'],[1000,{temperature:100},'Full scale'],[-1,{temperature:null,sensorFault:true},'Below input range'],[1001,{temperature:null,sensorFault:true},'Above input range']]},
 {name:'cooling',cases:[
 [290,{fan:false,alarm:false},'29°C idle'],[350,{fan:true,alarm:false},'35°C exact start'],[340,{fan:true,alarm:false},'34°C hold'],[300,{fan:true,alarm:false},'30°C exact hold'],[299,{fan:false,alarm:false},'29.9°C release'],[450,{fan:true,alarm:true},'45°C exact alarm'],[400,{fan:true,alarm:true},'40°C exact alarm hold'],[399,{fan:true,alarm:false},'39.9°C alarm reset'],[1001,{fan:false,sensorFault:true,temperature:null},'Invalid signal inhibits fan'],[290,{fan:false,alarm:false,sensorFault:false},'Valid recovery']]},
 {name:'tank',cases:[
 [{raw:200},{run:false,pump:false,warning:false},'20% system not started'],[{raw:200,start:true},{run:true,pump:true},'20% START'],[{raw:300},{run:true,pump:true},'30% keeps previous pump'],[{raw:500},{run:true,pump:true},'50% hysteresis hold'],[{raw:800},{run:true,pump:false},'80% exact pump stop'],[{raw:900},{run:true,pump:false,warning:true},'90% exact warning'],[{raw:700},{run:true,pump:false,warning:false},'70% remains off'],[{raw:299},{run:true,pump:true},'29.9% starts pump again'],[{raw:200,stop:true,start:true},{run:false,pump:false},'STOP overrides START'],[{raw:100,start:true},{run:true,pump:true},'Restart on low level'],[{raw:100,reset:true},{run:false,pump:false},'RESET clears run and pump'],[{raw:1001,start:true},{run:false,pump:false,sensorFault:true},'Invalid input blocks start']]},
 {name:'pressure',cases:[
 [{raw:100,start:true},{pressure:1,current:5.6,run:true,lowWarning:true,highAlarm:false,compressor:true},'1 bar START and low warning'],[{raw:250},{pressure:2.5,lowWarning:false,compressor:true},'2.5 bar low warning clear'],[{raw:500},{pressure:5,current:12,compressor:true},'5 bar nominal'],[{raw:800},{pressure:8,highAlarm:true,run:false,compressor:false},'8 bar exact high trip'],[{raw:700,start:true},{pressure:7,highAlarm:true,compressor:false},'7 bar holds alarm/START blocked'],[{raw:699},{pressure:6.99,highAlarm:false,run:false,compressor:false},'6.99 bar safe reset, no auto restart'],[{raw:500,start:true},{run:true,compressor:true},'Explicit restart'],[{raw:1001},{pressure:null,current:null,sensorFault:true,run:false,compressor:false},'Invalid signal fault'],[{raw:500},{sensorFault:false,run:false,compressor:false},'Valid recovery no auto restart'],[{raw:500,start:true,stop:true},{run:false,compressor:false},'STOP priority']]}
];
const evidence={engine:'AnalogPLC ladder-equivalent scan interpreter',runtime:process.version,generated_utc:new Date().toISOString(),suites:[],passed:0,failed:0};
for(const suite of suites){let state=P.initial(suite.name);const rows=[];
 for(const [input,expected,label] of suite.cases){const inp=typeof input==='number'?{raw:input}:input;const result=P.scan(suite.name,state,inp);state=result.state;const actual=Object.fromEntries(Object.keys(expected).map(k=>[k,state[k]]));let pass=true,error=null;
 try{assert.deepEqual(actual,expected)}catch(e){pass=false;error=e.message}
 rows.push({label,inputs:inp,expected,actual,pass,error,networkTrace:result.trace});evidence[pass?'passed':'failed']++;
 }evidence.suites.push({name:suite.name,rows});
}
const file=path.join(__dirname,'executed_results.json');fs.writeFileSync(file,JSON.stringify(evidence,null,2));
console.log(JSON.stringify({passed:evidence.passed,failed:evidence.failed,suites:evidence.suites.map(s=>[s.name,s.rows.length]),runtime:evidence.runtime},null,2));
process.exitCode=evidence.failed?1:0;
