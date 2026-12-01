// Feasible exact-code additions after completing the 135 remaining Labcorp review.
(() => {
 'use strict';
 const additions=[
  {
    "id": "labcorp-reviewed-135-186197",
    "testCode": "186197",
    "testName": "Influenza A and B Antigen EIA With Reflex",
    "status": "active",
    "specimenType": "Nasopharyngeal Swab",
    "drawContainer": "Viral Transport Medium (VTM)",
    "transportContainer": "Viral Transport Medium (VTM)",
    "transportTemperature": "Refrigerated",
    "transportTemperatureRaw": "Refrigerated",
    "preferredVolume": "1 nasopharyngeal swab in viral transport medium",
    "minimumVolume": "1 swab",
    "spin": "No",
    "specialInstructions": "Collect one nasopharyngeal swab in Labcorp-approved viral transport medium (VTM). Keep in original sealed device. Refrigerate and ship refrigerated. Never use dry or bacterial swab, prepared slide, freeze or transfer. Verify exact reflex order 186197 availability before collection; the current Labcorp direct EIA code 186064 verifies refrigeration and VTM.",
    "specialLabeling": "Label NASOPHARYNGEAL SWAB",
    "collectionCount": 1,
    "submissionCount": 1,
    "clinicalCategories": [
      "infectious",
      "respiratory",
      "microbiology"
    ],
    "searchAliases": [
      "flu EIA reflex",
      "influenza A B reflex",
      "NP flu antigen"
    ],
    "source": "https://cdos.halfpenny.com/labcorp/TestDisplay/186197"
  },
  {
    "id": "labcorp-reviewed-135-340337",
    "testCode": "340337",
    "testName": "Creatinine and Homovanillic Acid (HVA), 24-Hour Urine",
    "status": "active",
    "specimenType": "24-Hour Urine",
    "drawContainer": "24-Hour Urine Container",
    "transportContainer": "Sterile cup",
    "transportTemperature": "Room Temperature",
    "transportTemperatureRaw": "Room Temperature",
    "preferredVolume": "4 mL urine aliquot",
    "minimumVolume": "2 mL urine aliquot",
    "spin": "No",
    "specialInstructions": "Collect complete 24-hour urine in unpreserved clean collection container; discard first void and collect all subsequent voids including the final void after 24 hours. Mix total collected urine, record total 24-hour volume and collection start/end times. Submit 4 mL aliquot in a sealed sterile screw-cap cup at room temperature. HVA accepts NO preservative per Labcorp; do not acidify. CDOS exact combined code lists a 2 mL aliquot, and 4 mL accommodates the current HVA component preferred volume.",
    "specialLabeling": "Label 24-HOUR URINE; TOTAL VOLUME; START/END TIMES",
    "collectionCount": 1,
    "submissionCount": 1,
    "clinicalCategories": [
      "urinary",
      "endocrinology",
      "chemistry"
    ],
    "searchAliases": [
      "HVA 24 hour with creatinine",
      "creatU HVA24H",
      "homovanillic acid 24h"
    ],
    "source": "https://cdos.halfpenny.com/labcorp/TestDisplay/340337"
  },
  {
    "id": "labcorp-117994",
    "testCode": "117994",
    "testName": "Antiphosphatidylserine Antibodies, IgG, IgM, IgA",
    "status": "active",
    "specimenType": "Serum",
    "drawContainer": "SST / Gold",
    "alternativeContainer": "Red Top",
    "transportContainer": "SST / Gold (spun)",
    "transportTemperature": "Room Temperature",
    "transportTemperatureRaw": "Room Temperature",
    "preferredVolume": "1 mL serum",
    "minimumVolume": "0.5 mL",
    "spin": "Yes",
    "stability": "Room 14 days; refrigerated 14 days; frozen 14 days",
    "specialInstructions": "Allow blood to clot for at least 30 minutes; centrifuge within 2 hours. Submit original spun SST at room temperature. If using red-top serum, transfer separated serum to a serum transport tube. Avoid gross hemolysis, lipemia and bacterial contamination. Confirm exact-code availability and local shipping requirements with receiving Labcorp before collection; an older Labcorp specialty compendium specifies refrigerated serum.",
    "fastingStatus": "",
    "fastingInstructions": "",
    "clinicalCategories": [
      "immunology",
      "coagulation"
    ],
    "searchAliases": [
      "antiphosphatidylserine IgG/M/A",
      "phosphatidylserine antibodies",
      "aPS antibodies",
      "antiphosphatidylserine IgA IgG IgM"
    ],
    "source": "Labcorp Oklahoma exact performing code 117994: https://www.labcatalog.net/tests/?test=21439 ; Allina Health Labcorp Burlington sendout: https://labs.allinahealth.org/Lab/View?customObjectUID=f0b68b5b-6d27-4f54-b088-f8058a96b6c8&templateUID=ff24f908-cdc8-4068-84eb-6ce60783f288 ; verified 2026-12-01",
    "turnaroundTime": "3–5 days"
  }
];
 const catalog=window.SEED_TESTS||[];
 const existing=new Map(catalog.map(r=>[String(r.testCode||'').trim(),r]));
 for(const r of additions){const prior=existing.get(r.testCode);if(!prior){catalog.push(r);existing.set(r.testCode,r)}else if(prior.status==='pending'||prior.status==='reference') Object.assign(prior,r,{id:prior.id||r.id});}
 window.SEED_TESTS=catalog;
})();
