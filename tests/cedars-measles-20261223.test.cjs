'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
test('Cedars measles tests preserve immunity versus referral serum workflow', () => {
  const elements = new Map();
  const get = id => {
    if (!elements.has(id)) elements.set(id, {value:'', checked:false, innerHTML:'', textContent:'', classList:{add(){},toggle(){}}, setAttribute(){}, showModal(){}});
    return elements.get(id);
  };
  let printed = false;
  const sandbox = { window:{localStorage:{setItem(){}},print(){printed=true;}}, document:{getElementById:get}, console };
  vm.createContext(sandbox);
  for (const file of ['cedars-data.js','cedars-container-art.js','lab-smart-search.js']) vm.runInContext(read(file),sandbox);
  const app = read('cedars-app.js');
  const boundary = app.indexOf("  $('cedarsBlockedButton').addEventListener");
  assert.ok(boundary>0);
  vm.runInContext(app.slice(0,boundary)+'window.testApi={rank,exactMatches,collectionContainer,cedarsMenuContainerPath,originalCollectionGroup,transportBucket,makeRows,detail,add,printPlan};})();',sandbox);
  const api = sandbox.window.testApi;
  const immunity=sandbox.window.CEDARS_TESTS.find(t=>t.id==='measles-rubeola-immunity');
  const panel=sandbox.window.CEDARS_TESTS.find(t=>t.id==='measles-antibody-panel');
  for(const q of ['measles','rubeola']){
   assert.ok(api.rank(immunity,q)>0);
   assert.ok(api.rank(panel,q)>0);
  }
  assert.ok(api.exactMatches('LAB657').includes(immunity));
  assert.ok(api.exactMatches('Rubeola Antibody Panel').includes(panel));
  for(const q of ['LAB 657','measles titer','rubeola IgG','measles immune status'])assert.ok(api.rank(immunity,q)>0,q);
  for(const q of ['measles IgM','rubeola Ab IgM','IgM measles','measles IgG and IgM','rubeola serology']){
    assert.ok(api.rank(panel,q)>0,q);
    assert.equal(api.rank(immunity,q),0,q);
  }
  assert.equal(api.exactMatches('measles antibody').length,2);
  for(const q of ['rubella','German measles','measles PCR','rubeola RT-PCR']){
    assert.equal(api.rank(immunity,q),0,q);
    assert.equal(api.rank(panel,q),0,q);
  }
  const active=sandbox.window.CEDARS_TESTS.filter(t=>!t.hold);
  assert.equal(active.length,45);
  for(const record of active){
    assert.ok(record.aliases,'Missing aliases for '+record.id);
    assert.ok(api.rank(record,record.name)>0,record.name);
  }
  for(const [q,id] of [
    ['UCx','urine-culture'],['VRE screen','vre-screen'],['faecal calprotectin','stool-calprotectin'],
    ['stool leukocytes','stool-wbc'],['CSF bacterial culture','csf-culture'],['shingles PCR','hsv-vzv'],
    ['sed rate','esr'],['monkeypox','mpox'],['lactic acid','lactate-stat']
  ])assert.ok(api.rank(active.find(t=>t.id===id),q)>0,q);
  for(const [q,id] of [['FIT','fecal-guaiac'],['high sensitivity troponin I','troponin-i']])
    assert.equal(api.rank(active.find(t=>t.id===id),q),0,q);
  assert.equal(immunity.code,'LAB657');
  assert.match(immunity.turnaround,/3–5 days/);
  assert.equal(panel.code,'');
  assert.equal(panel.temp,'Refrigerated');
  assert.equal(panel.collect,immunity.collect);
  assert.equal(panel.containerType,'Gold SST');
  assert.equal(sandbox.window.CEDARS_CONTAINER_KIND(panel.collect),'goldSst');
  assert.equal(api.collectionContainer(panel),panel.collect);
  assert.match(api.cedarsMenuContainerPath(panel),/cedars-container-path-arrow/);
  api.detail(panel.id);
  assert.match(get('cedarsInfoBody').innerHTML,/minimum 0.5 mL/);
  assert.match(get('cedarsInfoBody').innerHTML,/referral laboratory/i);
  api.add(immunity.id);
  api.add(panel.id);
  assert.match(get('cedarsDraw').innerHTML,/2×/);
  api.printPlan();
  assert.ok(printed);
  const sheet=get('cedarsPrintSheet').innerHTML;
  assert.match(sheet,/5 mL gold-top SST/);
  assert.match(sheet,/3–5 days/);
  assert.match(sheet,/Storage \/ stability/);
  assert.match(sheet,/maximum 8 hours/);
  assert.match(sheet,/2–8°C/);
  assert.match(sheet,/up to 48 hours/);
  assert.match(sheet,/−20°C/);
  assert.match(sheet,/maximum refrigerated stability/);
  assert.match(sheet,/Separate serum and refrigerate/);
  assert.match(sheet,/minimum 0.5 mL/);
  assert.match(sheet,/confirm/i);
});
