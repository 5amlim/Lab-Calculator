const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const codes = '120188 167015 322000 373632 006056 081950 000810 001321 004598 001537 001214 004333 001024 001800 005009 001453'.split(' ');
function load() {
  const window = { addEventListener() {} };
  const document = { getElementById: () => null, querySelectorAll: () => [], addEventListener() {} };
  const localStorage = { getItem: () => null, setItem() {}, removeItem() {}, length: 0, key: () => null };
  for (const name of ['labcorp-data.js', 'labcorp-common-primary-care-data.js', 'labcorp-chemistry-panels-data.js', 'labcorp-expanded-menu-data.js', 'assets/js/labcorp/catalog/workbook-additions-core.js', 'assets/js/labcorp/catalog/infectious-and-immunity.js', 'labcorp-pediatric-requisition-20261027.js']) {
    new Function('window', read(name))(window);
  }
  window.SEED_TESTS = window.SEED_TESTS.filter(t => codes.includes(t.testCode));
  const source = read('labcorp-app.js').replace(/  init\(\);\s*\}\)\(\);\s*$/, '  window.audit = { database, buildTransportBagPlan, buildCollectionPlan, buildSubmissionContents, specimenPlanningVolumeMl, labcorpVolumePolicyEligible, isSpunSstSubmission, setMode: mode => { sstTubeMode = mode; } };\n})();');
  new Function('window', 'document', 'localStorage', source)(window, document, localStorage);
  const api = window.audit;
  const tests = api.database.filter(t => codes.includes(t.testCode));
  assert.equal(tests.length, 16);
  return { api, tests };
}
test('ApoB directory update and equal-volume alternate matrix parsing', () => {
  const { api, tests } = load();
  const apo = tests.find(t => t.testCode === '167015');
  assert.equal(apo.preferredVolume, '1 mL serum');
  assert.equal(apo.minimumVolume, '0.5 mL serum');
  assert.equal(api.specimenPlanningVolumeMl(apo), 0.65);
  const lipid = tests.find(t => t.testCode === '373632');
  assert.ok(Math.abs(api.specimenPlanningVolumeMl(lipid) - 1.09) < 1e-9);
  assert.equal(api.specimenPlanningVolumeMl(lipid, true), 0.96);
  assert.equal(api.specimenPlanningVolumeMl({ ...lipid, preferredVolume: '2 mL serum or 1 mL plasma' }), null);
  assert.equal(api.specimenPlanningVolumeMl({ ...lipid, specimenType: 'Whole Blood' }), null);
  assert.equal(api.specimenPlanningVolumeMl({ ...lipid, specialInstructions: 'Fill tube to capacity' }), null);
});
test('16-code non-patient fixture: separate temperatures, preserved EDTA and transfer routes', () => {
  const { api, tests } = load();
  for (const [mode, sstCount, rtSst] of [['gold', 5, 3], ['tiger', 4, 2]]) {
    api.setMode(mode);
    const bags = api.buildTransportBagPlan(tests);
    const items = api.buildCollectionPlan(tests, bags);
    assert.equal(items.find(i => i.className === 'tube-sst').count, sstCount);
    assert.equal(items.find(i => i.className === 'tube-lavender').count, 2);
    assert.equal(items.reduce((n,i) => n + i.count, 0), sstCount + 3);
    const rt = bags.find(b => b.label === 'Room-temperature bag');
    const cold = bags.find(b => b.label === 'Refrigerated bag');
    assert.ok(Math.abs(rt.sstEstimate.originalEstimate.sharedMl - 7.22) < 1e-9);
    assert.ok(Math.abs(cold.sstEstimate.originalEstimate.sharedMl - 2.05) < 1e-9);
    assert.equal(api.buildSubmissionContents(rt).find(i => i.key === 'sst-spun').count, rtSst);
    assert.equal(api.buildSubmissionContents(cold).find(i => i.key === 'sst-spun').count, 1);
    assert.ok(api.buildSubmissionContents(rt).some(i => !i.originalTube && i.tests.some(t => t.testCode === '167015')));
    assert.ok(api.buildSubmissionContents(rt).some(i => !i.originalTube && i.tests.some(t => t.testCode === '001800')));
  }
});
test('pool-size threshold remains local; other temperatures do not reduce the cushion', () => {
  const { api, tests } = load();
  const serum = tests.find(t => t.testCode === '322000');
  const group = Array.from({length: 10}, (_,i) => ({...serum, id: 'fixture-'+i, testCode: 'fixture-'+i}));
  const getVolume = ts => api.buildTransportBagPlan(ts).find(b => b.label === 'Room-temperature bag').sstEstimate.originalEstimate.sharedMl;
  assert.ok(Math.abs(getVolume(group.slice(0,9)) - 9*0.79) < 1e-9);
  assert.ok(Math.abs(getVolume(group) - 10*0.76) < 1e-9);
  const split = group.map((t,i) => i===9 ? {...t, transportTemperature:'Refrigerated',transportTemperatureRaw:'Refrigerated'} : t);
  assert.ok(Math.abs(getVolume(split) - 9*0.79) < 1e-9);
  const priority = group.map((t,i) => i===9 ? {...t,isStat:true} : t);
  assert.ok(Math.abs(getVolume(priority) - 9*0.79) < 1e-9);
});
