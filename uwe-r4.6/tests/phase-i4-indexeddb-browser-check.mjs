#!/usr/bin/env node
// Native IndexedDB acceptance in headless Chromium using HTTP + CDP.
// No Playwright, WebDriver, or external browser automation framework.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const browser=process.argv[2];
const html=path.resolve(process.argv[3]||'tests/phase-i4-increment-7-indexeddb-acceptance.html');
if(!browser||!fs.existsSync(browser))throw new Error('Usage: node tests/phase-i4-indexeddb-browser-check.mjs <chrome-headless-shell-path> [acceptance-html-path]');
if(!fs.existsSync(html))throw new Error('IndexedDB acceptance HTML is missing: '+html);
if(typeof WebSocket!=='function')throw new Error('Node.js WebSocket support is required (Node 22+).');
const content=fs.readFileSync(html);
const server=http.createServer((req,res)=>{
 if(req.method!=='GET'||(req.url!=='/'&&req.url!=='/index.html')){res.writeHead(404);res.end('Not found');return;}
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':content.length,'cache-control':'no-store'});res.end(content);
});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'uwe-idb-'));
let chrome,ws,nextId=0,stderr='';
const pending=new Map(),errors=[];
function send(method,params={}){
 const id=++nextId;
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP command timed out: '+method));},35000);
  pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));
 });
}
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const address=server.address(),url='http://127.0.0.1:'+address.port+'/',portFile=path.join(profile,'DevToolsActivePort');
 chrome=spawn(browser,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-extensions','--remote-debugging-port=0','--remote-debugging-address=127.0.0.1','--remote-allow-origins=*','--user-data-dir='+profile,url],{stdio:['ignore','ignore','pipe']});
 chrome.stderr.setEncoding('utf8');chrome.stderr.on('data',chunk=>{stderr=(stderr+chunk).slice(-10000);});
 const deadline=Date.now()+15000;
 while(!fs.existsSync(portFile)&&Date.now()<deadline){if(chrome.exitCode!==null)throw new Error('Chromium exited: '+stderr);await new Promise(r=>setTimeout(r,100));}
 if(!fs.existsSync(portFile))throw new Error('Timed out waiting for DevTools: '+stderr);
 const [port]=fs.readFileSync(portFile,'utf8').trim().split(/\r?\n/);
 let target;const targetDeadline=Date.now()+10000;
 while(Date.now()<targetDeadline&&!target){const response=await fetch('http://127.0.0.1:'+port+'/json/list');target=(await response.json()).find(x=>x.type==='page'&&x.url===url);if(!target)await new Promise(r=>setTimeout(r,100));}
 if(!target?.webSocketDebuggerUrl)throw new Error('No page DevTools target: '+stderr);
 ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('DevTools page connection timed out')),10000);ws.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});ws.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('DevTools page connection failed: '+stderr));},{once:true});});
 ws.addEventListener('message',event=>{let m;try{m=JSON.parse(event.data);}catch{return;}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails?.text||'Uncaught browser exception');if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result||{});}});
 await send('Runtime.enable');await send('Page.enable');
 // The initial target can be discovered before its first document finishes loading.
 // Navigate only after the CDP session is attached, then wait for that document's load
 // event so Runtime.evaluate cannot be invalidated by the initial context replacement.
 const pageLoaded=new Promise((resolve,reject)=>{const timer=setTimeout(()=>{ws.removeEventListener('message',handler);reject(new Error('Page load timed out'));},15000);function handler(event){let message;try{message=JSON.parse(event.data);}catch{return;}if(message.method!=='Page.loadEventFired')return;clearTimeout(timer);ws.removeEventListener('message',handler);resolve();}ws.addEventListener('message',handler);});
 await send('Page.navigate',{url});
 await pageLoaded;
 const evaluation=await send('Runtime.evaluate',{expression:`(async()=>{
  const controlsDeadline=Date.now()+10000;
  let button,status;
  while(Date.now()<controlsDeadline){
   button=document.querySelector('#run');
   status=document.querySelector('#status');
   if(button&&status)break;
   await new Promise(resolve=>setTimeout(resolve,50));
  }
  if(!button||!status)return {error:'Acceptance controls did not appear before the page readiness deadline.'};
  button.click();
  const deadline=Date.now()+20000;
  while(Date.now()<deadline){
   if(status.classList.contains('pass'))return {status:'pass',text:status.textContent,log:document.querySelector('#log')?.textContent||''};
   if(status.classList.contains('fail'))return {status:'fail',text:status.textContent,log:document.querySelector('#log')?.textContent||''};
   await new Promise(resolve=>setTimeout(resolve,100));
  }
  return {status:'timeout',text:status.textContent,log:document.querySelector('#log')?.textContent||''};
 })()`,awaitPromise:true,returnByValue:true});
 const result=evaluation.result?.value;
 if(!result)throw new Error('Browser evaluation returned no result: '+JSON.stringify(evaluation.exceptionDetails||{}));
 if(result.status!=='pass')throw new Error('IndexedDB browser acceptance did not pass: '+JSON.stringify(result));
 if(errors.length)throw new Error('Uncaught browser exception(s): '+errors.join(' | '));
 console.log('Native IndexedDB browser acceptance passed.');
 console.log(result.log.trim());
}catch(error){console.error(error?.stack||error);if(stderr)console.error(stderr);process.exitCode=1;}
finally{
 try{ws?.close();}catch{}
 if(chrome&&chrome.exitCode===null){chrome.kill('SIGTERM');await new Promise(resolve=>{const timer=setTimeout(()=>{chrome.kill('SIGKILL');resolve();},2000);chrome.once('exit',()=>{clearTimeout(timer);resolve();});});}
 await new Promise(resolve=>server.close(resolve));fs.rmSync(profile,{recursive:true,force:true});
}
