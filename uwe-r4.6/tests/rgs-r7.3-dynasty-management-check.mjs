import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../app/dynasty-management.js',import.meta.url),'utf8');
function node(tag){return {tag,children:[],style:{},attributes:{},listeners:{},value:'',className:'',type:'',_text:'',setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,fn){this.listeners[k]=fn;},append(...xs){this.children.push(...xs);},removeChild(x){this.children=this.children.filter(y=>y!==x);},get firstChild(){return this.children[0]||null;},focus(){},remove(){this.removed=true;},set textContent(v){this._text=String(v);this.children=[];},get textContent(){return this._text+this.children.map(x=>x?.textContent||'').join(' ');}};}
const document={body:node('body'),createElement:node};
const S={t:10,char:{name:'Ari'},party:{playerControlled:[{id:'character:protagonist',identity:{name:'Ari'}}],companions:[]},npcRecords:{'npc:heir':{name:'Heir'}},rel:{},rgs:{housesById:{},successionTitlesById:{},inheritanceClaimsById:{},successionAssessmentsById:{},successionRulingsById:{}}};
const app={state:S};
const ctx={app,document,rgsEnsureState:s=>s.rgs,rgsDossierCharacterName:(s,id)=>id==='character:protagonist'?'Ari':s.npcRecords[id]?.name||id,
rgsUpsertHouse:(s,x)=>{if(!x.id||!x.name)return{ok:false,reason:'invalid_house'};s.rgs.housesById[x.id]=x;return{ok:true,house:x};},
rgsUpsertSuccessionTitle:(s,x)=>{if(!s.rgs.housesById[x.houseId])return{ok:false,reason:'invalid_title_or_house'};s.rgs.successionTitlesById[x.id]=x;return{ok:true,title:x};},
rgsCreateInheritanceClaim:(s,x)=>{s.rgs.inheritanceClaimsById[x.id]=x;return{ok:true,claim:x};},
rgsAssessSuccession:(s,x)=>{const a={id:'assessment-1',...x,outcome:'provisional_successor',candidates:[]};s.rgs.successionAssessmentsById[a.id]=a;return{ok:true,assessment:a};}};
new Function(...Object.keys(ctx),source)(...Object.values(ctx));
app.openRgsDynastyManagement();
assert.equal(document.body.children.length,1,'management panel opens');
const overlay=document.body.children[0], text=overlay.textContent;
for(const phrase of ['Dynasty & House Management','Houses & dynasties','Create or update a house','Titles & offices','Inheritance claims','Succession assessment','Recorded rulings & succession history','membership is not inferred'])assert.ok(text.includes(phrase),'contains '+phrase);
assert.equal(overlay.children[0].attributes.role,'dialog','accessible dialog');
assert.ok(overlay.textContent.includes('Save house'));
assert.ok(overlay.textContent.includes('Save title'));
assert.ok(overlay.textContent.includes('Record inheritance claim'));
assert.ok(overlay.textContent.includes('Assess succession'));
console.log('RGS R7.3 dynasty management render and action-surface checks passed.');
