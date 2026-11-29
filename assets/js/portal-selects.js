/* v11.80: Animated, tube-badged in-page popovers for Add/Edit Test and Filter Tests.
   Native selects remain the source of truth for all existing app logic. */
(() => {
  const selectors = ['categoryFilter','specimenFilter','temperatureFilter','transportContainerFilter','fastingFilter','specimenType','drawContainer','transportContainer','transportTemperature','spin','tatRegionFilter','labcorpCrosswalkDirection','labcorpCrosswalkFilter'];
  const labels = {categoryFilter:'Clinical category',specimenFilter:'Specimen type',temperatureFilter:'Transport temperature',transportContainerFilter:'Transport container',fastingFilter:'Fasting',specimenType:'Specimen type',drawContainer:'Draw container',transportContainer:'Transport tube / container',transportTemperature:'Transport temperature',spin:'Spin requirement',tatRegionFilter:'Region',tatPopupRegion:'Region',labcorpCrosswalkDirection:'Compare from',labcorpCrosswalkFilter:'Match status'};
  const controls = [];
  let additionalSequence = 0;
  let active = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // A touch scroll dispatches pointerenter as the finger contacts a choice.
  // Only desktop-style mouse hover may automatically open/close side menus.
  // Touch users still have the chevron tap; keyboard users have ArrowRight.
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  function isMouseHover(event) {
    return canHover.matches && event.pointerType === 'mouse';
  }
  // These are the same tube illustration classes used by the results and print cards.
  // Labels and underlying option values are never changed.
  function tubeIconClass(name) {
    const value = String(name || '').toLowerCase();
    if (!value || /^(other \/ manually type|do not collect|verify official instructions)$/.test(value)) return '';
    const labcorp = document.body?.getAttribute('data-gallery-lab') === 'L';
    if (/\bnmr\s*lipo\s*tube\b/.test(value)) return 'tube-nmr-lipotube';
    if (/quanti[- ]?feron/.test(value)) {
      if (/\bnil\b/.test(value)) return 'tube-qft-nil';
      if (/\btb\s*1\b/.test(value)) return 'tube-qft-tb1';
      if (/\btb\s*2\b/.test(value)) return 'tube-qft-tb2';
      if (/\bmitogen\b/.test(value)) return 'tube-qft-mitogen';
      return 'tube-green';
    }
    if (/microtainer/.test(value)) {
      if (/lavender|edta/.test(value) && !/gray|fluoride/.test(value)) return 'tube-microtainer tube-micro-lavender';
      if (/gray|fluoride/.test(value)) return 'tube-microtainer tube-micro-gray';
      if (/\bpst\b|mint green/.test(value)) return /amber/.test(value) ? 'tube-microtainer tube-micro-amber-pst' : 'tube-microtainer tube-micro-mint';
      if (/heparin|green/.test(value)) return 'tube-microtainer tube-micro-green';
      if (/red top|no additive|clot activator/.test(value) && !/\bsst\b/.test(value)) return 'tube-microtainer tube-micro-red';
      if (/amber/.test(value)) return 'tube-microtainer';
      if (/gold|\bsst\b/.test(value)) return 'tube-microtainer tube-micro-gold';
      return 'tube-microtainer tube-micro-verify';
    }
    if (/\bsalivette\b/.test(value)) return 'tube-salivette';
    if (/uri[- ]?sponge/.test(value)) return 'tube-urisponge';
    if (/e[- ]?swab|\bamies\b/.test(value)) return 'tube-eswab';
    if (/\butm\b|\bvtm\b|viral transport|universal transport/.test(value)) return 'tube-utm';
    if (/cary[- ]?blair|para[- ]?pak\s+c\s*&\s*s/.test(value)) return 'tube-cary-blair';
    if (/\bformalin\b/.test(value)) return 'tube-op-formalin';
    if (/\bpva\b/.test(value)) return 'tube-op-pva';
    if (/para[- ]?pak\s+white|screw[- ]?cap(?:ped)?\s+stool/.test(value)) return 'tube-stool-clean';
    if (/blood\s+culture\s+bottles?/.test(value)) return 'tube-culture';
    if (/bac(?:t)?[\/ -]?alert|bactec/.test(value)) return 'tube-culture';
    if (/^(?:clean screw[- ]?capped plastic vial \(no preservative\)|polypropylene transport tube|chilled plastic screw[- ]?cap vial|plastic (?:serum|plasma) transport tube)$/.test(value)) return 'tube-transport tube-transport-green-top';
    if (/screw[- ]?cap(?:ped)?\s+csf/.test(value)) return 'tube-urine-cup';
    if (/dry\s+swab/.test(value)) return 'tube-transport';
    if (/\baffirm\b|\batts\b/.test(value)) return 'tube-affirm';
    if (/aptima/.test(value) && /\burine\b/.test(value)) return 'tube-aptima-urine';
    if (/aptima/.test(value) && /\bunisex\b|white[- ]?label/.test(value)) return 'tube-aptima-unisex';
    if (/aptima/.test(value) && /pap[- ]?vial|green[- ]?label|specimen transfer/.test(value)) return 'tube-aptima-transfer';
    if (/aptima/.test(value)) return 'tube-aptima';
    if (/total[- ]?fix/.test(value)) return 'tube-total-fix';
    if (/acid[- ]?washed|acid[- ]?rinsed|metal[- ]?free|trace[- ]?(?:metal|element)/.test(value) && !/royal[- ]?blue/.test(value)) {
      if (/\burine\b|\bcup\b|plastic\s+container/.test(value) &&
          !/\b(?:serum|plasma|whole\s*blood|rbcs?)\b/.test(value))
        return 'tube-trace-metal-container';
      const red = /\bserum\b|red[- ]?label/.test(value);
      const purple = /\bplasma\b|whole\s*blood|\brbcs?\b|red blood cells?|purple[- ]?label/.test(value);
      if (labcorp && red && purple) return 'tube-transport tube-metal-free-neutral';
      if (red) return 'tube-transport tube-metal-free-red-label';
      if (purple) return 'tube-transport tube-metal-free-purple-label';
      return labcorp ? 'tube-transport tube-metal-free-neutral' : 'tube-trace-metal-container';
    }
    if (/24\s*[- ]?hour\s+urine\s+(?:container|jug)/.test(value)) return 'tube-24h-urine';
    if (/sterile\s+(?:urine\s+)?cup|urine\s+collection\s+cup/.test(value)) return 'tube-urine-cup';
    if (/red\/yellow/.test(value)) return 'tube-ua-swirl';
    if (/gray|grey/.test(value) && /urine|culture|boric/.test(value)) return 'tube-urine-culture';
    if (/royal blue/.test(value)) {
      if (/no additive|red stripe/.test(value)) return 'tube-royal-no-additive';
      if (/heparin/.test(value)) return 'tube-royal-heparin';
      if (/edta|purple stripe/.test(value)) return 'tube-royal-edta';
      return 'tube-royal';
    }
    if (/amber/.test(value)) return 'tube-amber';
    if (/^frozen transport tube(?:\s*\(.*\))?$/.test(value))
      return labcorp ? 'tube-frozen-purple' : 'tube-transport tube-transport-green-top';
    if (/^transport tube(?:\s*\(unspecified\))?$/.test(value)) return 'tube-transport tube-transport-green-top';
    if (/serum transport|plasma transport/.test(value)) return 'tube-transport tube-transport-green-top';
    if (/viral transport|transport media|swab|collection kit|transport tube|transport vial|screw[- ]?cap vial|fibronectin/.test(value)) return 'tube-transport';
    if (/sst|gold/.test(value)) return 'tube-sst';
    if (/lavender/.test(value)) return 'tube-lavender';
    if (/pink/.test(value)) return 'tube-pink';
    if (/tan/.test(value)) return 'tube-tan';
    if (/heparin|green/.test(value)) return 'tube-green';
    if (/red top/.test(value)) return 'tube-red';
    if (/light blue|citrate/.test(value)) return 'tube-blue';
    if (/gray|grey/.test(value)) return 'tube-gray';
    if (/yellow/.test(value)) return 'tube-yellow';
    return '';
  }
  // Filter option values are category IDs, not names of physical tubes.
  function transportFilterIcon(value) {
    const labcorp = document.body?.getAttribute('data-gallery-lab') === 'L';
    return ({
      transport:'tube-transport tube-transport-green-top', sst:'tube-sst', original:'',
      serum:'tube-transport tube-transport-green-top',
      plasma:'tube-transport tube-transport-green-top',
      'frozen-transport': labcorp ? 'tube-frozen-purple' : 'tube-transport tube-transport-green-top',
      amber:'tube-amber',
      metal:'tube-trace-metal-container',
      'metal-serum':'tube-transport tube-metal-free-red-label',
      'metal-purple':'tube-transport tube-metal-free-purple-label',
      'metal-plasma':'tube-transport tube-metal-free-purple-label',
      'metal-urine':'tube-trace-metal-container',
      'metal-other':'tube-trace-metal-container',
      'sterile-cup':'tube-urine-cup', 'urine-cup':'tube-24h-urine',
      'urine-ua':'tube-ua-swirl', 'urine-culture':'tube-urine-culture',
      affirm:'tube-affirm', amies:'tube-eswab', 'fetal-fibronectin':'tube-transport',
      aptima:'tube-aptima', 'aptima-multitest':'tube-aptima',
      'aptima-unisex':'tube-aptima-unisex', 'aptima-urine':'tube-aptima-urine',
      'aptima-other':'tube-transport', viral:'tube-utm', stool:'tube-total-fix',
      serum:'tube-transport tube-transport-green-top', plasma:'tube-transport tube-transport-green-top',
      'chilled-vial':'tube-transport tube-transport-green-top', 'clean-vial':'tube-transport tube-transport-green-top',
      protease:'tube-transport', 'blood-culture':'tube-culture',
      microtainer:'tube-microtainer', qft:'tube-green', nmr:'tube-nmr-lipotube',
      '24h-urine':'tube-24h-urine', urisponge:'tube-urisponge',
      'cary-blair':'tube-cary-blair', 'stool-formalin':'tube-op-formalin',
      'stool-pva':'tube-op-pva', 'stool-clean':'tube-stool-clean', 'stool-other':'tube-stool-clean',
      'blood-red':'tube-red', 'blood-lavender':'tube-lavender', 'blood-pink':'tube-pink',
      'blood-green':'tube-green', 'blood-blue':'tube-blue', 'blood-gray':'tube-gray',
      'blood-yellow':'tube-yellow', 'blood-tan':'tube-tan',
      'blood-royal-blue-edta':'tube-royal-edta',
      'blood-royal-blue-serum':'tube-royal-no-additive',
      'blood-royal-blue-heparin':'tube-royal-heparin',
      salivette:'tube-salivette',
      'dry-swab':'tube-transport', 'cytology-vial':'tube-transport',
      'breath-bag':'', special:'tube-transport'
    })[value] || '';
  }
  function fieldName(item) {
    return item.select.dataset.field || item.select.id;
  }
  function accessibleLabel(item) {
    return labels[item.select.id] || item.select.closest('label')?.querySelector('.form-label-text')?.textContent.trim() || fieldName(item);
  }
  function sourceContainerName(item) {
    const card = item?.select.closest('.additional-container-card');
    const draw = card ? card.querySelector('[data-field="drawContainer"]') : document.getElementById('drawContainer');
    if (!draw) return '';
    const custom = card ? card.querySelector('[data-field="customDrawContainer"]') : document.getElementById('customDrawContainer');
    return draw.value === '__other__' ? custom?.value : draw.value;
  }
  // Keep one stored original-tube choice, with display wording specific to
  // the selected collection tube. Changing wording must not change saved values.
  function isSstSource(item) {
    const name = String(sourceContainerName(item) || '');
    return !/microtainer|quantiferon/i.test(name) && /\bsst\b|\bgold\b|serum separator|red\s*\/\s*black/i.test(name);
  }
  function optionLabel(item, option) {
    if (fieldName(item) === 'transportContainer' && option.value === 'Submit in original tube') {
      return isSstSource(item) ? 'Submit in original container (spun SST)' : 'Submit in original container (no transfer)';
    }
    return option.textContent.trim();
  }
  function iconFor(item, value) {
    const field = fieldName(item);
    if (!value || value === '__other__') return '';
    if (field === 'transportContainerFilter') return transportFilterIcon(value);
    if (!['drawContainer', 'transportContainer'].includes(field)) return '';
    if (fieldName(item) === 'transportContainer' && /^submit in original tube$/i.test(value)) {
      return tubeIconClass(sourceContainerName(item));
    }
    return tubeIconClass(value);
  }
  function iconElement(cls) {
    if (!cls) return null;
    const el = document.createElement('span');
    el.className = `portal-select-icon tube ${cls}`;
    el.setAttribute('aria-hidden', 'true');
    return el;
  }
  function animateClose(menu) {
    if (!menu || !menu.isConnected) return;
    menu.style.pointerEvents = 'none';
    menu.setAttribute('aria-hidden', 'true');
    menu.removeAttribute('id'); // Avoid duplicate active listbox IDs during the brief exit.
    if (reducedMotion.matches || !menu.animate) { menu.remove(); return; }
    const animation = menu.animate([
      {opacity: 1, transform: 'translateY(0) scale(1)'},
      {opacity: 0, transform: 'translateY(-3px) scale(.994)'}
    ], {duration: 105, easing: 'ease-in', fill: 'forwards'});
    animation.finished.then(() => menu.remove()).catch(() => menu.remove());
  }
  function closeAll(restoreFocus = false) {
    if (!active) return;
    const old = active;
    clearSubmenu(old);
    animateClose(old.menu);
    old.button.setAttribute('aria-expanded','false');
    active = null;
    if (restoreFocus) old.button.focus();
  }
  function sync(item) {
    const selected = item.select.selectedOptions[0];
    item.text.textContent = selected ? optionLabel(item, selected) : 'Choose an option';
    item.icon?.remove();
    item.icon = iconElement(iconFor(item, item.select.value));
    if (item.icon) item.button.insertBefore(item.icon, item.text);
    item.button.classList.toggle('portal-select-placeholder', !item.select.value);
    item.button.disabled = item.select.disabled;
    item.button.setAttribute('aria-label', `${accessibleLabel(item)}: ${item.text.textContent}`);
  }
  // Add Missing Test uses one vertically scrolling menu with subtle section
  // accents. The original <select> values and all collection rules stay intact.
  const containerSections = [
    {key:'original', label:'Original container / no transfer'},
    {key:'blood', label:'Blood collection tubes'},
    {key:'special-blood', label:'Specialty blood collection'},
    {key:'aliquots', label:'Transport & aliquot tubes'},
    {key:'urine', label:'Urine containers'},
    {key:'swabs', label:'Swabs, culture & cytology'},
    {key:'stool', label:'Stool containers'},
    {key:'special', label:'Specialty & body fluids'},
    {key:'other', label:'Other / verification'}
  ];
  function isFormContainerPicker(item) {
    return ['drawContainer', 'transportContainer'].includes(fieldName(item))
      && Boolean(item.select.closest('#testForm'));
  }
  function containerSection(item, option) {
    const name = (option.value + ' ' + option.textContent).toLowerCase();
    const draw = fieldName(item) === 'drawContainer';
    if (/__other__|do not collect|verify official instructions|manually type/.test(name)) return 'other';
    if (/submit in original/.test(name)) return 'original';
    if (/cary[- ]?blair|total[- ]?fix|formalin|\bpva\b|stool|para[- ]?pak/.test(name)) return 'stool';
    if (/24[- ]?hour urine|urine|uri[- ]?sponge|sterile cup|trace[- ]?metal[- ]?free (?:plastic|collection) container|red\/yellow swirl|gray[- ]?top urine/.test(name))
      return 'urine';
    if (/swab|amies|affirm|aptima|fetal fibronectin|viral transport|universal transport|\butm\b|thinprep|preservcyt|flocked np/.test(name))
      return 'swabs';
    if (/blood culture|bact\/alert|quanti[- ]?feron|microtainer|nmr lipotube/.test(name))
      return 'special-blood';
    if (/salivette|saliva|\bcsf\b/.test(name)) return 'special';
    if (/sst|gold|red top|lavender|pink edta|k2 edta|tan (?:top|sodium)|green (?:sodium|lithium|heparin)|light blue|citrate|royal blue|yellow acd|gray fluoride/.test(name))
      return 'blood';
    if (/transport|screw[- ]?cap|plastic vial|protease inhibitor|metal[- ]?free|acid[- ]?washed|amber|polypropylene|frozen|chilled/.test(name))
      return 'aliquots';
    return draw ? 'special' : 'aliquots';
  }
  function orderedPortalChoices(item) {
    const options = [...item.select.options].filter(option =>
      !option.hidden && !nestedGroupForValue(item, option.value));
    if (!isFormContainerPicker(item)) return options.map(option => ({option}));
    const groups = new Map(containerSections.map(section => [section.key, []]));
    const first = [];
    for (const option of options) {
      if (!option.value) first.push({option});
      else groups.get(containerSection(item,option)).push(option);
    }
    const rows = [...first];
    for (const section of containerSections) {
      const members = groups.get(section.key);
      if (!members.length) continue;
      rows.push({section, count:members.length});
      members.forEach(option => rows.push({option}));
    }
    return rows;
  }
  function position(item) {
    if (!active || active !== item) return;
    const box = item.button.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) { closeAll(); return; }
    const side = 12;
    const width = Math.min(Math.max(box.width, isFormContainerPicker(item) ? 286 : 210), innerWidth - side * 2);
    const left = Math.max(side, Math.min(box.left, innerWidth - side - width));
    const downSpace = innerHeight - box.bottom - 16;
    const upSpace = box.top - 16;
    const goUp = downSpace < 180 && upSpace > downSpace;
    const height = Math.min(isFormContainerPicker(item) ? 390 : 300, Math.max(95, (goUp ? upSpace : downSpace) - 8));
    item.menu.style.width = `${width}px`;
    item.menu.style.left = `${left}px`;
    item.menu.style.maxHeight = `${height}px`;
    const menuHeight = item.menu.classList.contains('tat-region-menu') ? Math.min(height, item.menu.offsetHeight) : height;
    item.menu.style.top = goUp ? `${Math.max(8, box.top - menuHeight - 7)}px` : `${Math.min(innerHeight - 10, box.bottom + 7)}px`;
    positionSubmenu(item);
  }
  // Subtypes stay in the original native select, so saved test values,
  // form edits, validation, and the filter engine never depend on visual menus.
  const specimenSideGroups = {
    Swab: ['Vaginal Swab', 'Vaginal-Rectal Swab', 'Cervicovaginal Swab',
      'Throat Swab', 'Nasopharyngeal Swab', 'Site-Specific Culture Swab'],
    'Body Fluid': ['CSF', 'Pericardial Fluid', 'Peritoneal Fluid', 'Pleural Fluid',
      'Synovial Fluid', 'Cervical Cytology Fluid']
  };
  function isSpecimenPicker(item) {
    return ['specimenType','specimenFilter'].includes(fieldName(item));
  }
  function specimenGroupForValue(item, value) {
    if (!isSpecimenPicker(item)) return '';
    const target = String(value || '').trim().toLowerCase();
    for (const [parent, values] of Object.entries(specimenSideGroups)) {
      if (values.some(value => value.toLowerCase() === target)) return parent;
    }
    return '';
  }
  function nestedGroupForValue(item, value) {
    if (fieldName(item) === 'transportContainerFilter') {
      return [...item.select.options].find(option => option.value === value)?.dataset.containerGroup || '';
    }
    return specimenGroupForValue(item, value);
  }
  function childOptionsFor(item, parent) {
    // Transport container groups are declared on the underlying native options
    // so the filter engine and the side menu use the exact same membership.
    if (fieldName(item) === 'transportContainerFilter') {
      return [...item.select.options].filter(option =>
        !option.hidden && !option.disabled && option.dataset.containerGroup === parent);
    }
    // Preserve the existing Swab / Body Fluid submenu behavior.
    if (!Object.prototype.hasOwnProperty.call(specimenSideGroups, parent)) return [];
    return [...item.select.options].filter(option =>
      !option.hidden && !option.disabled &&
      specimenGroupForValue(item, option.value) === parent);
  }
  function clearSubmenu(item) {
    if (!item) return;
    if (item.submenuAnchor) item.submenuAnchor.setAttribute('aria-expanded','false');
    item.submenu?.remove();
    // On touch screens the nested choices temporarily replace the main list.
    item.menu?.style.removeProperty('visibility');
    item.submenu = null;
    item.submenuAnchor = null;
  }
  // Returning from a nested specimen menu must not immediately reopen it
  // when keyboard focus moves back onto the parent option.
  function returnToSpecimenCategories(item, parentChoice) {
    clearSubmenu(item);
    item.submenuReturnTarget = parentChoice;
    parentChoice.focus({preventScroll:true});
  }
  function positionSubmenu(item) {
    if (!item?.submenu || !item.menu || !item.submenuAnchor) return;
    const main = item.menu.getBoundingClientRect();
    if (item.select.closest('#catalogFilterControl') && (matchMedia('(max-width: 720px), (hover: none) and (pointer: coarse)').matches)) {
      // Mobile filters use one vertical menu at a time. No left/right flyouts.
      const width = Math.min(main.width, innerWidth - 24);
      item.submenu.style.width = width + 'px';
      item.submenu.style.left = Math.max(12, Math.min(main.left, innerWidth - width - 12)) + 'px';
      item.submenu.style.top = main.top + 'px';
      item.submenu.style.maxHeight = item.menu.style.maxHeight;
      item.menu.style.visibility = 'hidden';
      return;
    }
    item.menu.style.removeProperty('visibility');
    const anchor = item.submenuAnchor.getBoundingClientRect();
    const width = Math.min(246, Math.max(180, innerWidth - 24));
    const height = Math.min(innerHeight - 20, Math.max(110, item.submenu.scrollHeight + 8));
    const rightSpace = innerWidth - main.right - 12;
    const leftSpace = main.left - 12;
    const left = rightSpace >= width + 6 ? main.right + 6
      : leftSpace >= width + 6 ? main.left - width - 6
      : Math.max(12, Math.min(main.left, innerWidth - width - 12));
    const top = Math.max(10, Math.min(anchor.top - 5, innerHeight - height - 10));
    item.submenu.style.width = width + 'px';
    item.submenu.style.maxHeight = Math.max(90, innerHeight - 20) + 'px';
    item.submenu.style.left = left + 'px';
    item.submenu.style.top = top + 'px';
  }
  function openSubmenu(item, parentChoice, parent, root, focusFirst = false) {
    const options = childOptionsFor(item, parent);
    if (!options.length) return;
    if (item.submenu?.dataset.group === parent && item.submenuAnchor === parentChoice) {
      if (focusFirst) item.submenu.querySelector('.portal-select-option:not(:disabled)')?.focus();
      return;
    }
    clearSubmenu(item);
    item.submenuReturnTarget = null;
    const submenu = document.createElement('div');
    submenu.className = 'portal-select-menu portal-select-submenu';
    submenu.setAttribute('role','listbox');
    submenu.setAttribute('aria-label', fieldName(item) === 'transportContainerFilter' ? 'Transport container choices' : parent + ' specimen types');
    submenu.dataset.group = parent;
    const heading = document.createElement('button');
    heading.type = 'button';
    heading.className = 'portal-select-submenu-heading';
    const parentLabel = item.select.options.namedItem?.(parent)?.textContent || [...item.select.options].find(option => option.value === parent)?.textContent || parent;
    heading.textContent = '← ' + (fieldName(item) === 'transportContainerFilter' ? parentLabel : parent + ' types');
    heading.setAttribute('aria-label',fieldName(item) === 'transportContainerFilter' ? 'Back to container categories' : 'Back to specimen categories');
    heading.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      returnToSpecimenCategories(item, parentChoice);
    });
    submenu.append(heading);
    options.forEach((option, index) => {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = 'portal-select-option';
      choice.setAttribute('role','option');
      choice.id = 'portal-subchoice-' + item.select.id + '-' + index;
      choice.dataset.value = option.value;
      choice.disabled = option.disabled;
      choice.setAttribute('aria-selected',String(option.value === item.select.value));
      if (option.value === item.select.value) choice.classList.add('is-selected');
      const icon = iconElement(iconFor(item, option.value));
      if (icon) choice.append(icon);
      const label = document.createElement('span');
      label.className = 'portal-option-label';
      label.textContent = optionLabel(item,option);
      choice.append(label);
      choice.addEventListener('click', e => {
        e.stopPropagation();
        selectChoice(item, option.value);
      });
      submenu.append(choice);
    });
    submenu.addEventListener('keydown', e => {
      const choices = [...submenu.querySelectorAll('.portal-select-option:not(:disabled)')];
      const index = choices.indexOf(document.activeElement);
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        returnToSpecimenCategories(item, parentChoice);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp' ||
                 e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? choices.length-1
          : (index + (e.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length;
        choices[next]?.focus();
      }
    });
    root.append(submenu);
    item.submenu = submenu;
    item.submenuAnchor = parentChoice;
    parentChoice.setAttribute('aria-expanded','true');
    positionSubmenu(item);
    if (focusFirst) submenu.querySelector('.portal-select-option:not(:disabled)')?.focus();
  }
  function selectChoice(item, value) {
    item.select.value = value;
    item.select.dispatchEvent(new Event('change', {bubbles:true}));
    closeAll();
    sync(item);
    item.button.focus();
  }
  // Frozen transport remains a temperature-specific submission choice in either lab.
  // When no temperature has been chosen, it remains available as a shortcut.
  function syncFrozenTransportOption() {
    const transport = document.getElementById('transportContainer');
    const temperature = document.getElementById('transportTemperature');
    const frozen = transport?.querySelector('option[value="Frozen Transport Tube"]');
    if (!transport || !temperature || !frozen) return;
    const available = !temperature.value || temperature.value === 'Frozen' ||
      transport.value === frozen.value;
    frozen.hidden = !available;
    frozen.disabled = !available;
  }
  function wireFrozenTransport() {
    const transport = document.getElementById('transportContainer');
    const temperature = document.getElementById('transportTemperature');
    if (!transport || !temperature || !transport.querySelector('option[value="Frozen Transport Tube"]')) return;
    transport.addEventListener('change', () => {
      if (transport.value === 'Frozen Transport Tube' && temperature.value !== 'Frozen') {
        temperature.value = 'Frozen';
        temperature.dispatchEvent(new Event('change', { bubbles: true }));
      }
      syncFrozenTransportOption();
      window.syncPortalSelects?.();
    });
    temperature.addEventListener('change', () => {
      // Never retain a frozen-only container after switching to a nonfrozen temperature.
      if (transport.value === 'Frozen Transport Tube' && temperature.value !== 'Frozen') {
        transport.value = '';
        transport.dispatchEvent(new Event('change', { bubbles: true }));
      }
      syncFrozenTransportOption();
      window.syncPortalSelects?.();
    });
    syncFrozenTransportOption();
  }
  function open(item, first = false) {
    if (active === item) { closeAll(); return; }
    closeAll();
    if (item.button.disabled) return;
    if (item.select.id === 'transportContainer') syncFrozenTransportOption();
    const menu = document.createElement('div');
    menu.className = 'portal-select-menu' + (isFormContainerPicker(item) ? ' portal-select-menu--container-grouped' : '');
    if (item.select.id === 'tatRegionFilter' || item.select.id === 'tatPopupRegion') menu.classList.add('tat-region-menu');
    if (item.select.id === 'labcorpCrosswalkDirection' || item.select.id === 'labcorpCrosswalkFilter')
      menu.classList.add('crosswalk-comparison-menu');
    menu.id = 'portal-menu-' + item.select.id;
    menu.setAttribute('role','listbox');
    menu.setAttribute('aria-label',accessibleLabel(item));
    // Top-level options remain actionable. Hover/focus their chevron to open
    // a side list. Tapping the chevron works on touch; clicking the label keeps
    // the generic Swab / Body Fluid selection available.
    const root = item.select.closest('dialog') ||
      item.select.closest('#catalogFilterControl') || document.body;
    orderedPortalChoices(item).forEach((entry, index) => {
      if (entry.section) {
        const heading = document.createElement('div');
        heading.className = 'portal-select-group-heading';
        heading.dataset.accent = entry.section.key;
        heading.setAttribute('role','presentation');
        const title = document.createElement('span');
        title.textContent = entry.section.label;
        const count = document.createElement('small');
        count.textContent = entry.count;
        count.setAttribute('aria-hidden','true');
        heading.append(title, count);
        menu.append(heading);
        return;
      }
      const option = entry.option;
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = 'portal-select-option';
      choice.setAttribute('role','option');
      choice.id = 'portal-choice-' + item.select.id + '-' + index;
      choice.dataset.value = option.value;
      const icon = iconElement(iconFor(item, option.value));
      if (icon) choice.append(icon);
      const optionText = document.createElement('span');
      optionText.className = 'portal-option-label';
      optionText.textContent = optionLabel(item, option);
      choice.append(optionText);
      choice.disabled = option.disabled;
      const children = childOptionsFor(item, option.value);
      const chosen = option.value === item.select.value ||
        children.some(child => child.value === item.select.value);
      choice.setAttribute('aria-selected',String(chosen));
      if (chosen) choice.classList.add('is-selected');
      if (children.length) {
        choice.classList.add('portal-select-has-submenu');
        choice.setAttribute('aria-haspopup','listbox');
        choice.setAttribute('aria-expanded','false');
        const arrow = document.createElement('span');
        arrow.className = 'portal-select-submenu-chevron';
        arrow.setAttribute('aria-label','Show ' + optionLabel(item, option) + ' options');
        arrow.setAttribute('title','Show ' + optionLabel(item, option) + ' options');
        arrow.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          openSubmenu(item,choice,option.value,root,true);
        });
        choice.append(arrow);
        choice.addEventListener('pointerenter', event => {
          if (!isMouseHover(event) || item.submenuReturnTarget === choice) return;
          openSubmenu(item,choice,option.value,root);
        });
        choice.addEventListener('focus', () => {
          if (!canHover.matches || item.submenuReturnTarget === choice) return;
          openSubmenu(item,choice,option.value,root);
        });
        // Only suppress the immediate re-entry after Back. A later hover,
        // keyboard revisit, chevron click, or ArrowRight may open it normally.
        choice.addEventListener('pointerleave', event => {
          if (isMouseHover(event) && item.submenuReturnTarget === choice) item.submenuReturnTarget = null;
        });
        choice.addEventListener('blur', () => {
          if (item.submenuReturnTarget === choice) item.submenuReturnTarget = null;
        });
      } else {
        choice.addEventListener('pointerenter', event => {
          if (isMouseHover(event)) clearSubmenu(item);
        });
        choice.addEventListener('focus', () => {
          if (canHover.matches) clearSubmenu(item);
        });
      }
      choice.addEventListener('click', e => {
        e.stopPropagation();
        selectChoice(item,option.value);
      });
      menu.append(choice);
    });
    root.append(menu);
    item.menu = menu;
    active = item;
    item.button.setAttribute('aria-expanded','true');
    position(item);
    const selected = menu.querySelector('.is-selected');
    (first ? menu.querySelector('.portal-select-option:not(:disabled)') :
      selected || menu.querySelector('.portal-select-option:not(:disabled)'))
      ?.scrollIntoView({block:'nearest'});
    menu.addEventListener('keydown', e => {
      const choices = [...menu.querySelectorAll('.portal-select-option:not(:disabled)')];
      const i = choices.indexOf(document.activeElement);
      if (e.key === 'Escape') {
        e.preventDefault();e.stopPropagation();closeAll(true);return;
      }
      if (e.key === 'ArrowRight') {
        const choice = choices[i];
        if (choice?.classList.contains('portal-select-has-submenu')) {
          e.preventDefault();
          openSubmenu(item, choice, choice.dataset.value, root, true);
        }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' ||
          e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? choices.length-1
          : (i + (e.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length;
        choices[next]?.focus();
      }
    });
  }
  // Enhance the separate specimen cards created after the form has loaded.
  // Retain their native select values for saving, validation, and existing workflows.
  function pruneAdditionalControls() {
    for (let i = controls.length - 1; i >= 0; i--) {
      if (controls[i].select.isConnected) continue;
      if (active === controls[i]) closeAll();
      controls.splice(i, 1);
    }
  }
  function enhanceAdditionalSelect(select) {
    if (!select || select.dataset.portalReady) return;
    select.id = 'portal-additional-' + (++additionalSequence);
    select.dataset.portalReady = 'true';
    // Additional specimen validation remains in collectAdditionalContainerRequirements.
    select.required = false;
    select.classList.add('portal-select-native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    const wrap = document.createElement('span');
    wrap.className = 'portal-select-wrap';
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'portal-trigger-' + select.id;
    button.className = 'portal-select-button';
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'portal-menu-' + select.id);
    const text = document.createElement('span');
    text.className = 'portal-select-text';
    const chevron = document.createElement('span');
    chevron.className = 'shared-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    button.append(text, chevron);
    wrap.append(button);
    select.after(wrap);
    const item = {select, button, text, wrap, menu: null, icon: null};
    controls.push(item);
    sync(item);
    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      open(item);
    });
    button.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        open(item);
        const choices = [...item.menu?.querySelectorAll('.portal-select-option:not(:disabled)') || []];
        const index = choices.findIndex(choice => choice.dataset.value === select.value);
        choices[Math.max(0, Math.min(choices.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))]?.focus();
      }
    });
    select.addEventListener('change', () => {
      sync(item);
      if (select.dataset.field === 'drawContainer') {
        const other = controls.find(control => control.select === select.closest('.additional-container-card')?.querySelector('[data-field="transportContainer"]'));
        if (other) sync(other);
      }
    });
  }
  function enhanceNamedSelect(select) {
      if (!select || select.dataset.portalReady) return;
      const id = select.id;
      select.dataset.portalReady = 'true';
      // Required values are validated by saveTestFromForm, which provides a useful toast.
      if (select.closest('#testForm')) select.required = false;
      select.classList.add('portal-select-native');
      select.tabIndex = -1;
      select.setAttribute('aria-hidden','true');
      const wrap = document.createElement('span');
      wrap.className = 'portal-select-wrap';
      const button = document.createElement('button');
      button.type = 'button';
      button.id = `portal-trigger-${id}`;
      button.className = 'portal-select-button';
      button.setAttribute('aria-haspopup','listbox');
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-controls',`portal-menu-${id}`);
      const text = document.createElement('span');
      text.className = 'portal-select-text';
      const chevron = document.createElement('span');
      chevron.className = 'shared-chevron';
      chevron.setAttribute('aria-hidden','true');
      button.append(text, chevron);
      wrap.append(button);
      select.after(wrap);
      const item = {select,button,text,wrap,menu:null,icon:null};
      controls.push(item);
      sync(item);
      button.addEventListener('click', e => {e.preventDefault();e.stopPropagation();open(item);});
      button.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          open(item);
          const choices = [...item.menu?.querySelectorAll('.portal-select-option:not(:disabled)') || []];
          const selectedIndex = choices.findIndex(ch=>ch.dataset.value===select.value);
          choices[Math.max(0,Math.min(choices.length-1,selectedIndex+(e.key==='ArrowDown'?1:-1)))]?.focus();
        }
      });
      select.addEventListener('change',()=>sync(item));
      if (id === 'tatRegionFilter' || id === 'tatPopupRegion') {
        // Keep the select's value and events, but remove its native control
        // from the rendered dialog so iOS cannot open its system picker.
        select.style.setProperty('display', 'none', 'important');
        wrap.classList.add('tat-region-portal');
        const label = Array.from(document.querySelectorAll('label[for]')).find(node => node.htmlFor === id);
        if (label) label.htmlFor = button.id;
      }
  }
  function init() {
    for (const id of selectors) enhanceNamedSelect(document.getElementById(id));
    // The original-tube icon is always derived from the current draw selection.
    const draw = document.getElementById('drawContainer');
    const customDraw = document.getElementById('customDrawContainer');
    const transport = controls.find(item => item.select.id === 'transportContainer');
    draw?.addEventListener('change', () => { if (transport) sync(transport); });
    customDraw?.addEventListener('input', () => { if (transport) sync(transport); });
    window.syncPortalSelects = () => { pruneAdditionalControls(); syncFrozenTransportOption(); controls.forEach(sync); };
    window.enhanceAdditionalPortalSelects = card => {
      pruneAdditionalControls();
      card?.querySelectorAll('select[data-field]').forEach(enhanceAdditionalSelect);
      window.syncPortalSelects();
    };
    wireFrozenTransport();
    window.enhanceNamedPortalSelect = select => { pruneAdditionalControls(); enhanceNamedSelect(select); };
    window.closePortalSelects = closeAll;
    window.focusPortalSelect = select => {
      const item = controls.find(item => item.select === select);
      if (item) item.button.focus(); else select.focus();
    };
    document.addEventListener('pointerdown', e => {
      if (active && !active.wrap.contains(e.target) && !active.menu.contains(e.target) &&
          !active.submenu?.contains(e.target)) closeAll();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && active) {e.preventDefault();e.stopPropagation();closeAll(true);}
    }, true);
    // Reposition on resize or main scrolling, with no movement of the underlying form.
    window.addEventListener('resize',()=> {if(active) position(active);},{passive:true});
    document.addEventListener('scroll', e => {
      if (active) {
        if (!active.menu.contains(e.target) && !active.submenu?.contains(e.target)) position(active);
        else positionSubmenu(active);
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
