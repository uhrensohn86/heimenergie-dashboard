const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const registry=new Map();const sandbox={HTMLElement:class{},customElements:{get:id=>registry.get(id),define:(id,c)=>registry.set(id,c)},window:{confirm:()=>true},console};
vm.createContext(sandbox);
let src=fs.readFileSync('dist/heimenergie-dashboard.js','utf8');
src=src.replace('  class HeimAnalysis extends','  window.tariffTest={costWindow,tariffSegments,tariffEnergyCost,tariffBaseCost,coveredMeterEnergy,hourlyEnergy};\n  class HeimAnalysis extends');
vm.runInContext(src,sandbox);
const h=sandbox.window.tariffTest,zone='Europe/Berlin',hour=3600000,close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const now=Date.parse('2026-04-04T12:00:00Z');
const [a,b]=h.costWindow(now,zone,'month',1);
assert.equal((b-a)/hour,743); // DST March
const rows=[{date:'2026-03-01',price:'0.3',base:'10'},{date:'2026-03-16',price:'0.4',base:'20'}];
const seg=h.tariffSegments(a,b,zone,rows,.9,99);
assert.equal(seg.length,2);assert.equal(seg[0].fallback,false);assert.equal(seg[1].price,.4);
close(h.tariffBaseCost(seg,zone),10*15/31+20*16/31);
close(h.tariffEnergyCost(seg,(x,y)=>(y-x)/hour),360*.3+383*.4);
assert.equal(h.tariffEnergyCost(seg,()=>null),null);
assert.equal(h.tariffBaseCost(h.tariffSegments(a,b,zone,[],null,null),zone),null);
assert.equal(h.tariffSegments(a,b,zone,[{date:'2026-04-01',price:'0.1',base:'1'}],.3,10)[0].fallback,true);
close(h.tariffBaseCost(h.tariffSegments(a,b,zone,[],.3,10),zone),10);
assert.equal(h.coveredMeterEnergy([[a,100],[b,200]],a,b),100);
assert.equal(h.coveredMeterEnergy([[a,100],[a+hour,90],[b,200]],a,b),null);
assert.equal(h.coveredMeterEnergy([[a,100],[b,200]],a-hour,b),null);
const [wa,wb]=h.costWindow(now,zone,'week',0);assert.equal((wb-wa)/hour,168);
const [ya,yb]=h.costWindow(now,zone,'year',0);close(h.tariffBaseCost(h.tariffSegments(ya,yb,zone,[],.3,10),zone),120);
const card=Object.create(registry.get('heimenergie-analysis').prototype);card.render=()=>{};card._source={mode:'backend',entity:'sensor.catalog',baseMonthly:10,priceFixed:.3};card._config={section:'costs'};card._period='month';card._costPeriodOffset=1;
const [start,end]=h.costWindow(Date.now(),'UTC','month',1);const stats=[];
for(let t=start-hour,n=0;t<end;t+=hour,n++)stats.push({start:t,sum:n});
let saved;card._hass={states:{meter:{state:'1000',attributes:{termumeter_register:'1.8.0'}}},user:{is_admin:true},config:{time_zone:'UTC'},callWS:async msg=>{
 if(msg.type==='heimenergie/tariff_history')return {revision:0,rows:[]};
 if(msg.type==='heimenergie/meter_history')return [[new Date(start).toISOString(),0,'monthly'],[new Date(end).toISOString(),(end-start)/hour*2,'monthly']];
 if(msg.type==='heimenergie/tariff_change'){saved=msg;return {revision:1,rows:[]};}
 return {e:stats};
}};
(async()=>{
 const ds=[{name:'Testgerät',energy_month:'e'}];assert.match(card.unifiedCosts(ds,.3),/geladen/);await Promise.resolve();
 const html=card.unifiedCosts(ds,.3);assert.match(html,/Haushaltskosten/);assert.match(html,/Nicht erfasster Verbrauch/);assert.match(html,/Testgerät/);assert.match(html,/geschätzt/i);assert.doesNotMatch(html,/Historische Gerätekosten/);
 card._tariffOpen=true;assert.match(card.tariffPanel(.3,'UTC'),/Tarif hinzufügen/);
 await card.tariffAction({dataset:{tariffAction:'add'}});assert.match(card.tariffPanel(.3,'UTC'),/data-tariff-form/);card._tariffDraft.date='2026-01-01';card._tariffDraft.price='0.25';card._tariffDraft.base='10';
 await card.tariffAction({dataset:{tariffAction:'save'}});assert.equal(saved.type,'heimenergie/tariff_change');assert.equal(saved.price,'0.25');assert.equal(saved.revision,0);assert.equal(card._tariffDraft,null);
 card._hass.user.is_admin=false;assert.doesNotMatch(card.tariffPanel(.3,'UTC'),/Tarif hinzufügen/);
 console.log('Tariff dates, changes, base shares, DST, household coverage, UI and permissions passed');
})().catch(err=>{console.error(err);process.exitCode=1;});
