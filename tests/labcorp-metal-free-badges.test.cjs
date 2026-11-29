const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function load(){
  const window={SEED_TESTS:[],addEventListener(){}};
  const document={getElementById:()=>null,querySelectorAll:()=>[],addEventListener(){}};
  const localStorage={getItem:()=>null,setItem(){},removeItem(){},length:0,key:()=>null};
  const app=read('labcorp-app.js').replace(/  init\(\);\s*\}\)\(\);\s*$/,'  window.audit = { transportTubeClass, tubeClass, splitSubmissionContainers, libraryTransportContainerBadges, printContainerBadges, normalizeRecord };\n})();');
  new Function('window','document','localStorage',app)(window,document,localStorage);
  new Function('window',read('assets/js/labcorp/catalog/workbook-additions-core.js'))(window);
  return {api:window.audit,zinc:window.audit.normalizeRecord(window.SEED_TESTS.find(x=>x.testCode==='001800'))};
}
test('Labcorp zinc uses the shared purple-label metal-free transport badge',()=>{
  const {api,zinc}=load();
  const item=api.splitSubmissionContainers(zinc)[0];
  assert.equal(item.className,'tube-transport tube-metal-free-purple-label');
  assert.equal(item.count,1);
  assert.ok(api.libraryTransportContainerBadges(zinc).includes('tube-metal-free-purple-label'));
  assert.ok(api.printContainerBadges(zinc).includes('tube-metal-free-purple-label'));
  assert.ok(api.printContainerBadges(zinc).includes('tube-royal-edta'));
});
test('Metal-free labels reflect known specimen material, not generic or frozen tube colors',()=>{
  const {api,zinc}=load();
  for(const [specimenType,suffix] of [['Serum','red-label'],['Plasma','purple-label'],['Whole Blood','purple-label'],['RBCs','purple-label'],['Serum or Plasma','neutral'],['','neutral']]){
    assert.equal(api.transportTubeClass({specimenType,transportTemperature:'Room Temperature'},'Metal-Free Transport Tube'),'tube-transport tube-metal-free-'+suffix);
  }
  assert.equal(api.transportTubeClass({specimenType:'Urine'},'Metal-Free Transport Tube'),'tube-trace-metal-container');
  assert.equal(api.transportTubeClass({specimenType:'Plasma',transportTemperature:'Frozen'},'Frozen Transport Tube'),'tube-frozen-purple');
  const split=api.splitSubmissionContainers({...zinc,testCode:'081162'});
  assert.equal(split.length,2);
  assert.ok(split.every(x=>x.className==='tube-transport tube-metal-free-purple-label' && x.count===1));
  const css=read('assets/css/container-badge-parity.css');
  assert.ok(css.includes('.tube-metal-free-red-label::before'));
  assert.ok(css.includes('.tube-metal-free-purple-label::before'));
});
