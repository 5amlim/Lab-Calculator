'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const open=require('./helpers/calculator-vm.cjs');
for(const [lab,path] of [['Quest','assets/js/app.js'],['Labcorp','labcorp-app.js']]){
  test(lab+' compatible whole-blood volumes, protected routes and separate card totals',()=>{
    const fixtures=Array.from({length:10},(_,i)=>({id:'fixture-wb-'+i,testCode:'fixture-wb-'+i,testName:'Whole blood '+i,specimenType:'Whole Blood',drawContainer:'Lavender EDTA',transportContainer:'Submit in Original Tube',preferredVolume:'4 mL EDTA whole blood',minimumVolume:'2 mL blood',transportTemperature:'Room Temperature',spin:'No',status:'active'}));
    const plasma={...fixtures[0],id:'fixture-plasma',testCode:'fixture-plasma',testName:'Plasma',specimenType:'Plasma',transportContainer:'Plasma Transport Tube',preferredVolume:'2 mL EDTA plasma',minimumVolume:'1 mL plasma',spin:'Yes'};
    const api=open(path,['database','comparablePlanningVolumes','requiredSourceSpecimenMl','buildTransportBagPlan','buildCollectionPlan','buildWholeBloodVolumePlan','bloodVolumeGroupForCollectionItem','pooledTubeEstimateForTests'],{records:[...fixtures,plasma]});
    const wb=api.database.filter(t=>t.id.startsWith('fixture-wb-')),p=api.database.find(t=>t.id==='fixture-plasma');
    assert.equal(wb.length,10);assert(p);
    const near=(a,b)=>assert(Math.abs(a-b)<1e-8,'Expected '+b+', got '+a);
    near(api.requiredSourceSpecimenMl(wb[0]),2.6);
    near(api.requiredSourceSpecimenMl(wb[0],true),2.4);
    near(api.pooledTubeEstimateForTests(wb.slice(0,9),'whole blood').sharedMl,23.4);
    near(api.pooledTubeEstimateForTests(wb,'whole blood').sharedMl,24);
    near(api.requiredSourceSpecimenMl(p),1.3);
    const large={...wb[0],preferredVolume:'7 mL whole blood',minimumVolume:'3 mL blood'};
    near(api.requiredSourceSpecimenMl(large),4);
    near(api.requiredSourceSpecimenMl({...large,minimumVolume:'4.1 mL'}),4.97);
    assert.equal(api.comparablePlanningVolumes({...p,minimumVolume:'1 mL whole blood'}),null);
    assert.equal(api.comparablePlanningVolumes({...p,minimumVolume:'1 mL heparin plasma'}),null);
    assert.equal(api.comparablePlanningVolumes({...p,minimumVolume:'1 mL pediatric'}),null);
    assert.equal(api.comparablePlanningVolumes({...p,minimumVolume:'3 mL'}),null);
    assert.equal(api.comparablePlanningVolumes({...p,minimumVolume:'1 mL per tube'}),null);
    const tests=[wb[0],p],bags=api.buildTransportBagPlan(tests),items=api.buildCollectionPlan(tests,bags),groups=api.buildWholeBloodVolumePlan(tests,items);
    const w=items.find(i=>i.tests.some(t=>t.id===wb[0].id)),q=items.find(i=>i.tests.some(t=>t.id===p.id));
    assert(w&&q&&w!==q);
    const wg=api.bloodVolumeGroupForCollectionItem(w,groups),pg=api.bloodVolumeGroupForCollectionItem(q,groups);
    assert.equal(wg.preferredMl,4);assert.equal(wg.minimumMl,2);
    assert.equal(pg.preferredMl,5);assert.equal(pg.minimumMl,2.5);
  });
}
