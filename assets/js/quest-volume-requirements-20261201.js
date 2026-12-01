// Exact-code Quest directory volumes verified December 1, 2026.
(() => {
  'use strict';
  const volumes = {
    '7065': { minimumVolume: '1 mL' },
    '17708': { preferredVolume: '1 mL serum', minimumVolume: '0.5 mL' },
    '19817': { minimumVolume: '0.25 mL' },
    '90867': { preferredVolume: '0.5 mL serum', minimumVolume: '0.5 mL' }
  };
  for (const record of window.SEED_TESTS || []) {
    if (record.specimenType === 'Serum' && Object.hasOwn(volumes, record.testCode)) {
      Object.assign(record, volumes[record.testCode]);
    }
  }
})();
