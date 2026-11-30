const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');
const source = fs.readFileSync(path.join(__dirname,'../dist/heimenergie-dashboard.js'),'utf8');
const start = source.indexOf('  class HeimAnalysis extends HeimCard {');
const end = source.indexOf('    onClick(event) {', start);
assert(start >= 0 && end > start);
assert(source.includes('<details data-balance-details><summary>Geräte im Vergleichszeitraum'));
// Execute the actual override with a minimal DOM/rebuild double.
class HeimCard {
  constructor() {
    this.node = null;
    this.loading = false;
    this.shadowRoot = {querySelector: selector => {
      assert.equal(selector,'[data-balance-details]');
      return this.node;
    }};
  }
  render() { this.node = this.loading ? null : {open:false}; }
}
const Analysis = vm.runInNewContext(source.slice(start,end)+'\n}\nHeimAnalysis;', {HeimCard});
test('default closed, manual open and close survive repeated HA renders', () => {
  const c = new Analysis(); c.render(); assert.equal(c.node.open,false);
  c.node.open = true; for(let i=0;i<10;i++){c.render(); assert.equal(c.node.open,true);}
  c.node.open = false; c.render(); assert.equal(c.node.open,false);
});
test('open state survives a temporary view without the breakdown', () => {
  const c = new Analysis(); c.render(); c.node.open = true;
  c.loading = true; c.render(); c.render(); assert.equal(c.node,null);
  c.loading = false; c.render(); assert.equal(c.node.open,true);
});
