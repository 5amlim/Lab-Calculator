'use strict';
// Structural audit: catalog values are not independent directory verification.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

async function load(page,app,lab,appSource=null,sstMode=null){
  const files=[...read(page).matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi)]
    .map(m=>m[1].split('?')[0]);
  const stop=files.indexOf(app);
  assert(stop>=0,app+' source not loaded by page');
  const nodes=new Map();
  const node=()=>({value:'',checked:false,options:[],dataset:{},style:{},
    classList:{add(){},remove(){},toggle(){},contains(){return false}},
    addEventListener(){},setAttribute(){},removeAttribute(){},
    appendChild(){},querySelector(){return null},querySelectorAll(){return []}});
  const document={body:{dataset:{galleryLab:lab==='quest'?'Q':'L'}},
    getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},
    querySelector(){return null},querySelectorAll(){return []},addEventListener(){},createElement:node};
  const localStorage={getItem(key){return key.endsWith('.sstMode.v1') ? sstMode : null},setItem(){},removeItem(){}};
  const sandbox={document,localStorage,console,URL,URLSearchParams,Blob,Response,
    DecompressionStream,atob,btoa,Uint8Array,TextDecoder,TextEncoder,setTimeout,clearTimeout,
    location:{search:'',origin:'https://5amlim.github.io',href:'https://5amlim.github.io/Lab-Calculator/'+page},
    addEventListener(){},removeEventListener(){}};
  sandbox.window=sandbox;sandbox.parent=sandbox;
  const context=vm.createContext(sandbox);
  for(const file of files.slice(0,stop))vm.runInContext(read(file),context,{filename:file,timeout:30000});
  if(lab==='quest')await sandbox.QUEST_MISSING_DIRECTORY_READY;
  const code=appSource || read(app);
  const hook='  init();';
  assert(code.includes(hook));
  vm.runInContext(code.replace(hook,
    '  window.__fullMathAudit={database,explicitCollectionCount,explicitSubmissionCount,'+
    'normalizeRecord,expandedCollectionTests,buildTransportBagPlan,buildCollectionPlan,'+
    'buildSubmissionContents,splitSubmissionContainers,isOriginalContainerSubmission,'+
    'canonicalCollectionContainer,urineCollectionType,groupSubmissionContainersForPrint,'+
    'parseVolumeMl,parseSimpleMl,requiredSourceSpecimenMl,pooledCollectionMaterial,'+
    'buildWholeBloodVolumePlan,bloodVolumeGroupForCollectionItem,hasCollectionFillRule,printCollectionWholeBloodDetail,'+
    'wholeBloodOneTubeTarget:typeof wholeBloodOneTubeTarget===\'function\'?wholeBloodOneTubeTarget:null,'+
    'recommendedCollectionTubesForTest,volumeForRequirement,wholeBloodConversionFactor,'+
    'volumePolicyEligible:'+(lab==='quest'?'questVolumePolicyEligible':'labcorpVolumePolicyEligible')+','+
    'comparable:typeof comparablePlanningVolumes===\'function\'?comparablePlanningVolumes:null};'),
    context,{filename:app,timeout:30000});
  await Promise.resolve(); await Promise.resolve();
  assert(sandbox.__fullMathAudit,lab+' full audit API was not initialized');
  return sandbox.__fullMathAudit;
}

const {execFileSync}=require('node:child_process');
const out=process.env.VOLUME_AUDIT_OUTPUT;
const base=process.env.VOLUME_AUDIT_BASE;
const near=(a,b)=>Math.abs(a-b)<1e-8;
const csv=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
const total=items=>items.reduce((sum,item)=>sum+Number(item.count),0);
const readBase=app=>base?execFileSync('git',['show',base+':'+app],{encoding:'utf8',maxBuffer:4*1024*1024}):null;
const numeric=value=>{const m=String(value||'').trim().match(/^(\d+(?:\.\d+)?|\.\d+)\s*m\s*l(?:\s+(?:of\s+)?([a-z][a-z0-9 -]*))?$/i);return m?Number(m[1]):null;};
const testCode=t=>String(t.testCode||'');
const testId=t=>String(t.id||t.testCode);
const specimen=t=>String(t.specimenType||'').toLowerCase();
const simpleBlood=t=>/^(whole blood|wholeblood|blood)$/.test(specimen(t));
const catalogSource=t=>String(t.source||'');
const flagsFor=(t,api)=>{
  const flags=[];
  const blood=/\b(?:blood|serum|plasma|rbc|rbcs|platelet)\b/i.test(t.specimenType||'');
  const p=numeric(t.preferredVolume),m=numeric(t.minimumVolume);
  if(!String(t.preferredVolume||'').trim()) flags.push('preferred_not_listed');
  if(!String(t.minimumVolume||'').trim()) flags.push('minimum_not_listed');
  if(p!==null&&m!==null&&m>p) flags.push('possible_minimum_above_preferred');
  if(p===0||m===0) flags.push('zero_numeric_volume');
  if(blood&&String(t.preferredVolume||'').trim()&&String(t.minimumVolume||'').trim()&&!api.comparable(t)) flags.push('noncomparable_or_qualified_volume');
  if(blood&&/whole blood/i.test([t.preferredVolume,t.minimumVolume].join(' '))&&/serum|plasma/i.test(t.specimenType)) flags.push('whole_blood_draw_vs_processed_specimen_review');
  if(blood&&api.volumePolicyEligible(t)&&api.comparable(t)){
    const {minimum,preferred}=api.comparable(t);
    const planned=api.requiredSourceSpecimenMl(t);
    if(Number.isFinite(planned)&&planned<minimum-1e-8) flags.push('planning_target_below_comparable_minimum');
    if(simpleBlood(t)&&!near(planned,api.wholeBloodOneTubeTarget(t,minimum+0.3*(preferred-minimum),minimum))) flags.push('whole_blood_small_pool_policy_mismatch');
    if(simpleBlood(t)&&!near(api.requiredSourceSpecimenMl(t,true),api.wholeBloodOneTubeTarget(t,minimum+0.2*(preferred-minimum),minimum))) flags.push('whole_blood_large_pool_policy_mismatch');
  }
  return flags;
};
function plan(api,tests){
  const expanded=api.expandedCollectionTests(tests);
  const bags=api.buildTransportBagPlan(expanded);
  const items=api.buildCollectionPlan(expanded,bags);
  const shipments=bags.flatMap(bag=>api.buildSubmissionContents(bag));
  const groups=api.buildWholeBloodVolumePlan(expanded,items);
  const cards=items.map(item=>{
    const g=api.bloodVolumeGroupForCollectionItem(item,groups);
    return {label:item.label, count:item.count, className:item.className,
      tests:(item.tests||[]).map(testId),preferred:g?.preferredMl??null,minimum:g?.minimumMl??null,
      fill:g?.hasFillRule??false,dedicated:g?.dedicatedTubes??0};
  });
  return {draws:total(items),submissions:total(shipments),cards};
}
for(const [lab,page,app] of [['quest','index.html','assets/js/app.js'],['labcorp','labcorp.html','labcorp-app.js']]){
  test(lab+' whole-catalog volume consistency and before/after audit',{timeout:300000},async()=>{
    const api=await load(page,app,lab);
    const oldSource=readBase(app),old=oldSource?await load(page,app,lab,oldSource):null;
    const active=api.database.filter(row=>row.status==='active');
    if(lab==='labcorp'){
      const codes=['511154','511162','511238','706994'];
      const selected=codes.map(code=>active.find(row=>String(row.testCode)===code));
      assert.ok(selected.every(Boolean),'All genetic and Homocysteine records are active');
      const bags=api.buildTransportBagPlan(selected);
      const items=api.buildCollectionPlan(selected,bags);
      assert.equal(items.reduce((sum,item)=>sum+item.count,0),4,'Three separate genetic lavender tubes and one plasma lavender');
      assert.equal(bags.flatMap(b=>api.buildSubmissionContents(b)).reduce((sum,item)=>sum+item.count,0),4,'Three original whole-blood tubes and one plasma transport tube');
    }
    assert(active.length>1000,'Full active catalog must load');
    const oldRows=new Map((old?.database||[]).filter(t=>t.status==='active').map(t=>[testId(t),t]));
    const result=[],summary={lab,active:active.length,expandedRoutes:0,wholeBlood:0,eligibleWholeBlood:0,
      beforeAfterAvailable:!!old,changedDrawCounts:0,changedSubmissionCounts:0,flags:{},errors:0};
    const policyFailures=[];
    for(const row of active){
      const expanded=api.expandedCollectionTests([row]);
      summary.expandedRoutes+=expanded.length;
      if(simpleBlood(row))summary.wholeBlood++;
      if(simpleBlood(row)&&api.volumePolicyEligible(row)&&api.comparable(row))summary.eligibleWholeBlood++;
      let current,previous,err='';
      try{
        current=plan(api,[row]);
        if(old&&oldRows.has(testId(row)))previous=plan(old,[oldRows.get(testId(row))]);
      }catch(e){err=String(e.stack||e);summary.errors++;}
      if(previous&&current&&previous.draws!==current.draws)summary.changedDrawCounts++;
      if(previous&&current&&previous.submissions!==current.submissions)summary.changedSubmissionCounts++;
      for(const route of expanded){
        const flags=flagsFor(route,api);
        if(err)flags.push('planner_exception');
        if(current&&(!Number.isFinite(current.draws)||!Number.isFinite(current.submissions)))flags.push('invalid_count');
        for(const f of flags)summary.flags[f]=(summary.flags[f]||0)+1;
        if(flags.some(f=>f.startsWith('whole_blood_')&&f.endsWith('policy_mismatch')))policyFailures.push([testCode(route),flags]);
        const target=api.comparable(route)&&api.volumePolicyEligible(route)?api.requiredSourceSpecimenMl(route):null;
        result.push([testCode(row),testCode(route),route.testName,route.specimenType,route.drawContainer,
          route.preferredVolume,route.minimumVolume,target,previous?.draws,current?.draws,previous?.submissions,current?.submissions,
          flags.join('; '),catalogSource(route),err]);
      }
    }
    // Use actual mixed carts, including different specimen matrices of the same tube type.
    const pools=new Map();
    for(const row of active){const key=String(row.drawContainer||'')+'|'+specimen(row);if(!pools.has(key))pools.set(key,[]);pools.get(key).push(row);}
    const blood=active.filter(t=>/\b(?:serum|plasma|whole blood)\b/i.test(t.specimenType||''));
    let mixed=0,cardFailures=[];
    for(let n=0;n<120;n++){
      const rows=Array.from(new Map(Array.from({length:12},(_,i)=>blood[(n*31+i*103)%blood.length]).map(t=>[testId(t),t])).values());
      const expanded=api.expandedCollectionTests(rows),bags=api.buildTransportBagPlan(expanded),items=api.buildCollectionPlan(expanded,bags),groups=api.buildWholeBloodVolumePlan(expanded,items);
      for(const item of items){
        const g=api.bloodVolumeGroupForCollectionItem(item,groups);
        if(!g)continue;
        const own=new Set((item.tests||[]).map(testId));
        if(g.tests.some(t=>!own.has(testId(t))))cardFailures.push({cart:n,label:item.label,tests:g.tests.map(testId)});
      }
      mixed++;
    }
    summary.mixedCarts=mixed;summary.mixedCardFailures=cardFailures.length;summary.policyFailures=policyFailures.length;
    console.log('VOLUME_AUDIT '+JSON.stringify(summary));
    if(out){
      fs.mkdirSync(out,{recursive:true});
      const header=['order_code','route_code','test_name','specimen','draw_container','preferred_raw','minimum_raw','small_pool_target_ml','before_draws','after_draws','before_submissions','after_submissions','review_flags','catalog_source','planner_error'];
      fs.writeFileSync(path.join(out,lab+'-all-active-volume-audit.csv'),[header,...result].map(row=>row.map(csv).join(',')).join('\n')+'\n');
      fs.writeFileSync(path.join(out,lab+'-volume-audit-summary.json'),JSON.stringify(summary,null,2)+'\n');
    }
    assert.equal(summary.errors,0,'Planner exceptions; see per-record report');
    assert.equal(cardFailures.length,0,'A collection card includes a different card’s tests');
    assert.deepEqual(policyFailures,[],'Whole-blood cushion mismatches; see per-record report');
  });
}


for (const mode of ['gold', 'tiger']) {
  test('confirmed directory volume corrections in ' + mode + ' mode', async () => {
    const quest = await load('index.html', 'assets/js/app.js', 'quest', null, mode);
    const labcorp = await load('labcorp.html', 'labcorp-app.js', 'labcorp', null, mode);
    const find = (api, code) => {
      const row = api.database.find(entry => entry.status === 'active' && entry.testCode === code);
      assert.ok(row, code);
      return row;
    };
    for (const [code, minimum] of [['7065', 1], ['17708', 0.5], ['19817', 0.25], ['90867', 0.5]]) {
      const row = find(quest, code);
      assert.equal(quest.comparable(row).minimum, minimum, code);
      assert.ok(quest.requiredSourceSpecimenMl(row) >= minimum, code);
      assert.ok(quest.requiredSourceSpecimenMl(row, true) >= minimum, code);
    }
    const physicalPlan = (api, code) => {
      const tests = api.expandedCollectionTests([find(api, code)]);
      const bags = api.buildTransportBagPlan(tests);
      return {
        items: api.buildCollectionPlan(tests, bags),
        submissions: bags.flatMap(bag => api.buildSubmissionContents(bag))
      };
    };
    const cognitive = physicalPlan(quest, '18634');
    assert.equal(total(cognitive.submissions), 5);
    assert.equal(total(cognitive.submissions.filter(item => !item.originalTube)), 4);
    const vitamins = physicalPlan(quest, '10195');
    assert.equal(total(vitamins.submissions), 4);
    assert.equal(total(vitamins.items), 5);
    const serumAliquots = vitamins.submissions.find(item => item.label === 'Serum Transport Tubes');
    assert.equal(serumAliquots.count, 2);
    assert.match(serumAliquots.detail, /Folate\/B12: plastic tube.*B2\/B3\/B5: amber/);
    const pediatric = physicalPlan(labcorp, '608035');
    assert.equal(total(pediatric.items), mode === 'gold' ? 2 : 1);
    for (const code of ['310', '325', '336']) {
      const original = physicalPlan(labcorp, code);
      assert.equal(total(original.items), 1);
      assert.equal(total(original.submissions), 1);
      assert.equal(original.items[0].label, 'Large SST (7 mL draw)');
      assert.equal(original.submissions[0].label, original.items[0].label);
      const printed = labcorp.printCollectionWholeBloodDetail(original.items[0], []);
      assert.match(printed, /Preferred<\/b><strong>7 mL/);
      assert.match(printed, /Minimum<\/b><strong>7 mL/);
    }
    const anemia = physicalPlan(labcorp, '004800');
    const venous = anemia.items.find(item => item.className === 'tube-lavender');
    const printed = labcorp.printCollectionWholeBloodDetail(venous, []);
    assert.match(printed, /Minimum<\/b><strong>1 full tube/);
  });
}
