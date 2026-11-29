const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
function load() {
  const fixtures = Array.from({length:10}, (_,i) => ({id:'fixture-'+i,testCode:'fixture-'+i,testName:'Synthetic serum '+i,specimenType:'Serum',drawContainer:'SST / Gold',transportContainer:'SST / Gold (spun)',preferredVolume:'2 mL serum',minimumVolume:'1 mL serum',transportTemperature:'Room Temperature',transportTemperatureRaw:'Room Temperature',spin:'Yes',status:'active'}));
  const window = {SEED_TESTS:fixtures,addEventListener(){}};
  const document = {getElementById:()=>null,querySelectorAll:()=>[],addEventListener(){}};
  const localStorage = {getItem:()=>null,setItem(){},removeItem(){},length:0,key:()=>null};
  const source = fs.readFileSync(path.join(__dirname,'../assets/js/app.js'),'utf8').replace('  init();\n  };','  window.audit = { database, questPolicyVolume, questVolumePolicyEligible, buildTransportBagPlan, buildCollectionPlan, setMode: mode => {sstTubeMode=mode;} };\n  };');
  new Function('window','document','localStorage',source)(window,document,localStorage);
  return {api:window.audit,tests:window.audit.database.filter(x=>x.id.startsWith('fixture-'))};
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9, 'expected '+b+', got '+a);
test('Quest 30% cushion for small compatible pools, 20% for ten or more',()=>{
  const {api,tests}=load();
  assert.equal(tests.filter(api.questVolumePolicyEligible).length,10);
  for(const [mode,expected] of [['gold',5],['tiger',3]]){
    api.setMode(mode);
    for(const [n,volume,count] of [[1,1.3,1],[9,11.7,expected],[10,12,expected]]){
      const selected=tests.slice(0,n),bags=api.buildTransportBagPlan(selected);
      near(bags[0].sstEstimate.originalEstimate.sharedMl,volume);
      assert.equal(api.buildCollectionPlan(selected,bags)[0].count,count);
    }
  }
});
test('Quest temperature separation and protected requirements remain unchanged',()=>{
  const {api,tests}=load();
  const split=api.buildTransportBagPlan(tests.map((x,i)=>i===9?{...x,transportTemperature:'Refrigerated',transportTemperatureRaw:'Refrigerated'}:x));
  near(split.find(x=>x.label==='Room-temperature bag').sstEstimate.originalEstimate.sharedMl,11.7);
  near(split.find(x=>x.label==='Refrigerated bag').sstEstimate.originalEstimate.sharedMl,1.3);
  for(const [fields,expected] of [[{specialInstructions:'Dedicated tube; do not share'},2],[{specialInstructions:'Fill tube to capacity'},2],[{minimumVolume:'4 mL serum',preferredVolume:'5 mL serum'},5],[{specialInstructions:'Minimum volume is not acceptable'},2]]){
    const x={...tests[0],...fields};
    assert.equal(api.questVolumePolicyEligible(x),false);
    near(api.questPolicyVolume(x,parseFloat(x.preferredVolume),parseFloat(x.minimumVolume),2.5,false),expected);
  }
});
