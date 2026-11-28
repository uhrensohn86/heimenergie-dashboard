const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const registry = new Map();
const sandbox = {HTMLElement:class {}, customElements:{get:id=>registry.get(id),define:(id,cls)=>registry.set(id,cls)}, window:{},console};
vm.createContext(sandbox);
let source = fs.readFileSync("dist/heimenergie-dashboard.js","utf8");
source=source.replace("  class HeimAnalysis extends", "  window.test={balanceWindow,readingAt,hourlyEnergy};\n  class HeimAnalysis extends");
vm.runInContext(source,sandbox);
const {balanceWindow,readingAt,hourlyEnergy}=sandbox.window.test;
const hour=3600000;
const data=[{start:-hour,sum:3},{start:0,sum:5},{start:hour,sum:9}];
assert.equal(hourlyEnergy(data,0,2*hour),6);
assert.equal(hourlyEnergy(data,hour/2,2*hour),5);
assert.equal(hourlyEnergy(data.slice(1),0,2*hour),null);
assert.equal(hourlyEnergy([{start:-hour,sum:5},{start:0,sum:3}],0,hour),null);
assert.equal(readingAt([[0,10],[hour,16]],hour/2),13);
assert.equal(readingAt([[0,10],[hour,16]],2*hour),null);
for(const [date,length] of [["2026-03-29T12:00Z",167],["2026-10-25T12:00Z",169]]){
 const range=balanceWindow([[Date.parse(date),1]],"week",0,"Europe/Berlin");
 assert.equal((range[1]-range[0])/hour,length);
}
const card=Object.create(registry.get("heimenergie-analysis").prototype);
const archive=[["2026-11-02T00:00:00Z","100"],["2026-11-02T02:00:00Z","112"]];
const t=Date.parse(archive[0][0]);
const calls=[];
card.render=()=>{};
card._hass={states:{meter:{attributes:{termumeter_register:"1.8.0",history_count:2}}},config:{time_zone:"UTC"},callWS:async msg=>{
 calls.push(msg.type);
 if(msg.type==="heimenergie/meter_history")return archive;
 return {e:data.map(r=>({...r,start:t+r.start}))};
}};
(async()=>{
 const devices=[{energy_month:"e"}];
 card.balance(devices); await Promise.resolve();card.balance(devices);await Promise.resolve();
 const html=card.balance(devices);
 assert.match(html,/12,00 kWh/);
 assert.match(html,/Nicht erfasster Verbrauch<\/div><div class="value">6,00 kWh/);
 assert.equal(calls.length,2);
 console.log("Historical balance, interval alignment, coverage and DST passed");
})().catch(e=>{console.error(e);process.exitCode=1;});
