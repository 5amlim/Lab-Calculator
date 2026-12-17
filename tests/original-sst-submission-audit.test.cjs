'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const read = file => readFileSync(resolve(__dirname, '..', file), 'utf8');
const labs = [
  { name:'Quest', page:'index.html', app:'assets/js/app.js', corrected:['265','285','287','822','7286','30740','34391'],
    primary:'265', transfer:'206', protected:['683','16983','6631'] },
  { name:'Labcorp', page:'labcorp.html', app:'labcorp-app.js', corrected:['081786','235036','409500','503658','520385'],
    primary:'520385', transfer:'001560', protected:['002030','001560','501561','004800','140715'] }
];

async function openCalculator(lab, mode) {
  const stub = { classList:{contains:()=>false}, dataset:{galleryLab:lab.name==='Quest'?'Q':'L'} };
  const document = { body:stub, getElementById:()=>null, querySelectorAll:()=>[], addEventListener(){} };
  const localStorage = { getItem:key=>key.includes('sstMode')?mode:null, setItem(){}, removeItem(){} };
  const globals = { document, localStorage, URL, URLSearchParams, Blob, Response, DecompressionStream,
    atob, btoa, TextDecoder, TextEncoder, Uint8Array, setTimeout, clearTimeout, console, addEventListener(){}, removeEventListener(){},
    location:{search:'',origin:'https://5amlim.github.io',href:'https://5amlim.github.io/Lab-Calculator/'+lab.page} };
  globals.window = globals;
  globals.parent = globals;
  const context = vm.createContext(globals);
  const scripts = [...read(lab.page).matchAll(/<script\b[^>]*\bsrc="([^"?]+)(?:\?[^"]*)?"/gi)].map(m=>m[1]);
  const end = scripts.indexOf(lab.app);
  assert(end >= 0);
  for (const file of scripts.slice(0,end)) vm.runInContext(read(file),context,{filename:file});
  if (globals.QUEST_MISSING_DIRECTORY_READY) await globals.QUEST_MISSING_DIRECTORY_READY;
  const hook = '  init();';
  const source = read(lab.app);
  assert(source.includes(hook));
  vm.runInContext(source.replace(hook, `  window.sstAudit = {
    database, expandedCollectionTests, buildTransportBagPlan, buildCollectionPlan, buildSubmissionContents,
    isOriginalContainerSubmission, selectedSstIsTiger, selectedSstEstimateForBag, printSubmissionSourceBadges,
    printDetailRows, printCollectionSubmissionPlan, rankLibraryTest, transportContainerFilterCategories, applyUserState,
    printOrderOfDraw, printContainerBadges, drawContainerBadge, isSstDraw
  };`),context,{filename:lab.app});
  await Promise.resolve();
  return globals.sstAudit;
}

for (const lab of labs) for (const mode of ['gold','tiger']) {
  test(`${lab.name} verified SST routes integrate with the full live catalog and ${mode} planner`,async()=>{
    const api = await openCalculator(lab,mode);
    assert.equal(api.selectedSstIsTiger(),mode === 'tiger');
    const find = code => {
      const row = api.database.find(r=>r.testCode === code);
      assert(row,code);
      return row;
    };
    for (const code of lab.corrected) {
      const row = find(code);
      assert.equal(row.status,'active');
      assert.equal(row.drawContainer,'SST / Gold');
      assert.equal(row.transportContainer,'SST / Gold (spun)');
      assert.equal(row.spin,'Yes');
      assert(api.isOriginalContainerSubmission(row));
      assert.equal(api.rankLibraryTest(code,row),2000);
      assert(api.transportContainerFilterCategories(row).includes('sst'));
      assert(!api.transportContainerFilterCategories(row).includes('transport'));
      const bags = api.buildTransportBagPlan([row]);
      const source = api.buildCollectionPlan([row],bags);
      const items = api.buildSubmissionContents(bags[0]);
      assert.equal(items.length,1);
      assert(items[0].originalTube);
      assert.equal(items[0].count,source[0].count);
      assert.match(items[0].label,mode==='tiger'?/tiger/i:/gold/i);
      if (['285','287','7286','34391'].includes(code)) {
        assert.match(row.specialInstructions,/protect(?:ed)? from light.*foil/i,code);
        assert.match(api.printDetailRows(row),/protect(?:ed)? from light/i,code);
        assert.match(api.printCollectionSubmissionPlan([row]),/print-label-process"><span>Process<\/span><div>Protect from light/i,code);
      }
      if (['081786','503658','520385'].includes(code)) assert.match(row.specialInstructions,/if (?:using a )?red.top/i);
      if (['503658','520385'].includes(code)) assert.match(row.specialInstructions,/frozen shipping only/i);
    }
    for (const code of lab.protected) assert.notEqual(find(code).transportContainer,'SST / Gold (spun)',code);
    const original = find(lab.primary);
    const transfer = find(lab.transfer);
    const order = api.expandedCollectionTests([original,transfer]);
    const bags = api.buildTransportBagPlan(order);
    assert.equal(bags.length,1);
    const estimate = api.selectedSstEstimateForBag(bags[0]);
    assert.equal(estimate.originalTubes,1);
    assert.equal(estimate.transferSourceTubes,1);
    assert.equal(api.buildCollectionPlan(order,bags).reduce((n,item)=>n+item.count,0),2);
    const shipments = api.buildSubmissionContents(bags[0]);
    assert.equal(shipments.length,2);
    assert.match(api.printSubmissionSourceBadges(shipments.find(item=>!item.originalTube)),/print-source-count">1/);
    assert.equal(api.printSubmissionSourceBadges(shipments.find(item=>item.originalTube)),'');
    const local = { ...original, transportContainer:'Transport Tube', specialInstructions:'Manual instruction.' };
    const withOverride = api.applyUserState({ overrides:[local], customTests:[] });
    assert.equal(withOverride.find(r=>r.testCode===lab.primary).specialInstructions,local.specialInstructions);
    assert.equal(withOverride.find(r=>r.testCode===lab.primary).transportContainer,local.transportContainer);
  });
}

for (const mode of ['gold','tiger']) {
  test(`Quest 16690 stays dedicated and unspun in ${mode} mode`,async()=>{
    const api = await openCalculator(labs[0],mode);
    const rows = api.database.filter(r => r.testCode === '16690');
    assert.equal(rows.length,1);
    const row = rows[0];
    assert.equal(row.status,'active');
    assert.equal(row.specimenType,'Whole Blood');
    assert.equal(row.spin,'No');
    assert.equal(row.preferredVolume,'15 mL whole blood (7.5 mL per tube)');
    assert.equal(row.minimumVolume,'7.5 mL whole blood total');
    assert.equal(row.transportTemperature,'Refrigerated');
    assert.equal(api.rankLibraryTest('16690',row),2000);
    assert(!api.isSstDraw(row));
    assert(api.isOriginalContainerSubmission(row));
    assert(api.transportContainerFilterCategories(row).includes('sst'));
    const bags = api.buildTransportBagPlan([row]);
    assert.equal(bags.length,1);
    assert.match(bags[0].label,/Refrigerated/i);
    const source = api.buildCollectionPlan([row],bags);
    assert.equal(source.length,1);
    assert.equal(source[0].count,2);
    assert.equal(source[0].className,'tube-tiger-sst');
    assert.match(source[0].label,/Tiger SST/);
    const items = api.buildSubmissionContents(bags[0]);
    assert.equal(items.length,1);
    assert.equal(items[0].count,2);
    assert.equal(items[0].className,'tube-tiger-sst');
    assert(items[0].originalTube);
    assert.doesNotMatch(items[0].detail,/spun|centrifug/i);
    assert.match(api.drawContainerBadge(row.drawContainer),/data-fixed-sst="true"/);
    assert.match(api.printContainerBadges(row),/Tiger SST/);
    assert.match(api.printOrderOfDraw([row]),/Tiger SST \(required\)/);
    const print = api.printCollectionSubmissionPlan([row]);
    assert.match(print,/Tiger SST/);
    assert.match(print,/Do not centrifuge/i);
    assert.doesNotMatch(print,/Gold \/ SST|Spin ✓|SST \(Spun\)/i);
    const other = api.database.find(r=>r.testCode==='265');
    const combined = api.expandedCollectionTests([row,other]);
    const mixedBags = api.buildTransportBagPlan(combined);
    const mixed = api.buildCollectionPlan(combined,mixedBags);
    assert.equal(mixed.filter(item=>item.className==='tube-tiger-sst').reduce((n,item)=>n+item.count,0),2);
    assert.equal(mixed.filter(item=>item.className==='tube-sst').reduce((n,item)=>n+item.count,0),1);
    assert.match(api.printOrderOfDraw(combined),/Tiger SST \(required\)/);
    if(mode==='gold') assert.match(api.printOrderOfDraw(combined),/Gold \/ SST/);
  });
}
