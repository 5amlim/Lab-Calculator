// Original SST submission verified in Quest MASTER, MET, PHP and TMP.
(() => {
  'use strict';

  const verifiedRoutes = [
    ["265", "seed-228", "Transport tube", "Centrifuge and submit the original spun SST."],
    ["285", "seed-9", "Amber transport tube / protect from light", "Protect from light by wrapping the original spun SST in foil. For a transferred serum or plasma alternative, use an amber transport vial. Avoid hemolysis.", "Protect from light"],
    ["287", "quest-287-20260915", "Amber transport tube / protect from light", "Protect from light by wrapping the original spun SST in foil. For a transferred serum or plasma alternative, use an amber transport vial. Avoid hemolysis. Unacceptable specimens: Hemolysis • Anticoagulants other than heparin", "Protect from light"],
    ["822", "seed-822-quest-expansion-20260914", "Plastic screw-cap serum transport vial", "Allow blood to clot and centrifuge within 1 hour. Submit the original spun SST. Lithium- or sodium-heparin plasma may also be acceptable if ordered/routed accordingly."],
    ["7286", "quest-7286-20260915", "Amber transport tube / protect from light", "Protect from light by wrapping the original spun SST in foil. If using a separate serum vial as the alternative, protect it from light in an amber or foil-wrapped vial. Avoid hemolysis. Unacceptable specimens: Hemolysis • Anticoagulants other than heparin", "Protect from light"],
    ["30740", "seed-124", "Transport tube", "Centrifuge and submit the original spun SST. Biotin can interfere: collect at least 8 hours after standard doses or 72 hours after megadoses. STRENSIQ may falsely elevate results; consider an alternate method with the ordering clinician. Plasma is unacceptable."],
    ["34391", "quest-34391-20260915", "Amber transport tube / protect from light", "Centrifuge and submit the original spun SST. Keep protected from light by wrapping the SST in foil. Unacceptable specimens: Hemolysis • Anticoagulants other than heparin • Received frozen", "Protect from light"],
  ];

  function applyVerifiedRoutes() {
    const recordsByCode = new Map((window.SEED_TESTS || []).map(test => [String(test.testCode), test]));
    for (const [code, id, previousTransport, instructions, processingCue] of verifiedRoutes) {
      const test = recordsByCode.get(code);
      if (test?.id !== id || test.status !== 'active' || test.drawContainer !== 'SST / Gold' ||
          test.specimenType !== 'Serum' || test.spin !== 'Yes' ||
          test.transportTemperature !== 'Room Temperature' || test.transportContainer !== previousTransport) continue;
      test.transportContainer = 'SST / Gold (spun)';
      test.specialInstructions = instructions;
      if (processingCue) test.specialLabeling = [test.specialLabeling, processingCue].filter(Boolean).join("; ");
    }
  }

  if (window.QUEST_MISSING_DIRECTORY_READY) {
    window.QUEST_MISSING_DIRECTORY_READY = window.QUEST_MISSING_DIRECTORY_READY.then(applyVerifiedRoutes);
  } else {
    applyVerifiedRoutes();
  }
})();
