/* App: state, screens, wizard. */
(() => {
  const { esc, money, moneyK, dateLong, dateShort, ageStr, num } = UI;
  const KEY = 'retirementPlan.v1';
  const todayYM = () => new Date().toISOString().slice(0, 7);

  // ---------- state ----------
  // This file is public: never put anyone's real details in it.
  function defaultPerson(name) {
    return { name, birthdate: '', working: true, salary: 0, contributionAnnual: 0, ssMonthlyFRA: null, ssClaimAge: name === 'Dad' ? 70 : 67,
      pensionMonthly: 0, pensionStartAge: 65, pensionCola: false, keepWorkingYears: 0, workHealthAnnual: null };
  }
  // null means "not answered yet". Never put example amounts here: the Home screen asks for what is missing.
  function defaultPlan() {
    return {
      version: 2,
      people: [defaultPerson('Mom'), defaultPerson('Dad')],
      accounts: [],
      house: { saleLow: null, saleHigh: null, saleGuess: null, mortgageBalance: null, purchasePrice: null, improvements: 0,
        commissionPct: 5, attorneyMisc: 3500, movingCost: 9000, currentPropertyTax: 0, currentInsurance: 1500, currentHoaMonthly: 0, currentMortgageMonthly: 0 },
      newHome: { priceLow: null, priceHigh: null, hoaMonthly: 0 },
      spending: { essentialsMonthly: 0, travelAnnual: null, dogAnnual: null, otherAnnual: 0, carCount: RULES.defaults.carCount, carPrice: null, carEveryYears: RULES.defaults.carEveryYears },
      assumptions: { care: 'balanced', acaSubsidy: true },
      scenario: { retireDate: todayYM(), salePrice: null, state: 'NJ', newHomePrice: null, sellHouse: true, claimAge0: 67, claimAge1: 70 },
      settings: { finnhubKey: '', avKey: '', textSize: 'normal', setupDone: false },
      pricesUpdated: null
    };
  }
  const uid = () => Math.random().toString(36).slice(2, 10);
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const p = JSON.parse(raw); return migrate(Object.assign(defaultPlan(), p)); }
    } catch (e) { console.error('Could not load the saved plan', e); }
    return defaultPlan();
  }
  // Version 1 plans started with example amounts. Blank any that were never changed so they get asked for.
  function clearExamples(p) {
    const H = p.house || {}, NH = p.newHome || {}, Sp = p.spending || {}, sc = p.scenario || {};
    if (H.saleLow === 1000000 && H.saleHigh === 1400000) { H.saleLow = H.saleHigh = H.saleGuess = null; sc.salePrice = null; }
    if (NH.priceLow === 400000 && NH.priceHigh === 700000) { NH.priceLow = NH.priceHigh = null; sc.newHomePrice = null; }
    if (Sp.dogAnnual === 2500) Sp.dogAnnual = null;
    if (Sp.carPrice === 35000) Sp.carPrice = null;
    if (!Sp.travelAnnual) Sp.travelAnnual = null;
    if (!H.mortgageBalance) H.mortgageBalance = null;
    (p.people || []).forEach(x => { if (!x.ssMonthlyFRA) x.ssMonthlyFRA = null; if (x.workHealthAnnual === 3000) x.workHealthAnnual = null; });
    p.version = 2;
  }
  function migrate(p) {
    if (num(p.version, 1) < 2) clearExamples(p);
    // Earlier versions offered North Carolina by mistake; any cost quotes entered for it no longer apply
    if (p.scenario && p.scenario.state === 'NC') { p.scenario.state = 'SC'; delete p.scenario.propertyTaxRate; delete p.scenario.homeInsurance; }
    const d = defaultPlan();
    for (const k of ['house', 'newHome', 'spending', 'assumptions', 'scenario', 'settings']) p[k] = Object.assign({}, d[k], p[k] || {});
    p.people = (p.people || []).slice(0, 2).map((x, i) => { const d = defaultPerson(i ? 'Dad' : 'Mom'); const m = Object.assign(d, x); return m; });
    while (p.people.length < 2) p.people.push(defaultPerson(p.people.length ? 'Dad' : 'Mom'));
    p.accounts = (p.accounts || []).map(a => Object.assign({ id: uid(), name: '', owner: 0, type: '401k', balance: 0, cash: 0, holdings: [] }, a));
    if (p.scenario.retireDate < todayYM()) p.scenario.retireDate = todayYM();
    return p;
  }
  let plan = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(plan)); } catch (e) { UI.toast('Could not save (storage full or blocked)'); } }

  // ---------- share link / backup ----------
  function encodePlan() {
    const json = JSON.stringify(plan);
    const bytes = new TextEncoder().encode(json);
    let bin = ''; bytes.forEach(b => bin += String.fromCharCode(b));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodePlan(s) {
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
    const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function shareUrl() { return location.origin + location.pathname + '#plan=' + encodePlan(); }

  // ---------- navigation ----------
  const screens = ['home', 'money', 'house', 'us', 'advice', 'settings', 'wizard'];
  let current = 'home';
  const $ = (sel, root = document) => root.querySelector(sel);
  function show(name) {
    current = name;
    screens.forEach(s => $('#screen-' + s).classList.toggle('active', s === name));
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.screen === name));
    window.scrollTo(0, 0);
    render();
  }
  document.getElementById('tabs').addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) show(t.dataset.screen); });
  document.getElementById('btnTextSize').addEventListener('click', () => {
    const order = ['normal', 'large', 'xlarge'];
    plan.settings.textSize = order[(order.indexOf(plan.settings.textSize) + 1) % order.length];
    applyTextSize(); save(); UI.toast('Text size: ' + plan.settings.textSize);
  });
  function applyTextSize() { document.documentElement.dataset.size = plan.settings.textSize || 'normal'; }

  function render() {
    const fn = { home: renderHome, money: renderMoney, house: renderHouse, us: renderUs, advice: renderAdvice, settings: renderSettings, wizard: renderWizard }[current];
    fn && fn();
  }
  function personName(i) { return plan.people[i] && plan.people[i].name ? plan.people[i].name : (i ? 'Dad' : 'Mom'); }
  function agesAt(date) { return plan.people.map(p => Calc.ageOn(p.birthdate, date)); }
  // What must be entered before a dollar answer means anything
  function missingItems() {
    const m = [], H = plan.house, selling = plan.scenario.sellHouse !== false;
    Calc.unlikelyEntries(plan).forEach(({ person, field, value }) => m.push([field === 'contribution'
      ? `Please check: ${personName(person)} adds ${money(value)} to a 401(k)/IRA each year? That looks too high for the pay entered. Enter only what is added per year; the total balance goes under Our Money`
      : `Please check: ${personName(person)}'s Social Security of ${money(value)} a month? That looks like a yearly amount`, 'us']));
    if (!plan.people.every(p => p.birthdate)) m.push(['Birthdays for both of you', 'us']);
    plan.people.forEach((p, i) => { if (p.ssMonthlyFRA == null && !(num(p.ssCollectingMonthly) > 0)) m.push([`${personName(i)}'s Social Security amount (from ssa.gov, or 0 if none)`, 'us']); });
    if (!(num(plan.spending.essentialsMonthly) > 0)) m.push(['What you spend each month on everyday living', 'us']);
    if (!plan.accounts.length) m.push(['Your savings and investment accounts', 'money']);
    if (!(num(H.saleLow) > 0)) m.push(['What your house might sell for', 'house']);
    if (selling) {
      if (H.mortgageBalance == null) m.push(['Mortgage still owed (0 if paid off)', 'house']);
      if (!(num(H.purchasePrice) > 0)) m.push(['What you paid for the house (for the tax on the sale)', 'house']);
      if (!(num(plan.newHome.priceLow) > 0)) m.push(['Price range for the next home', 'house']);
    } else if (!(num(H.currentPropertyTax) > 0)) m.push(['Property tax per year on your house', 'house']);
    return m;
  }
  // Blank items that are counted as $0 until filled in
  function blankExtras() {
    const m = [], Sp = plan.spending;
    if (Sp.travelAnnual == null) m.push(['Travel per year', 'us']);
    if (Sp.dogAnnual == null) m.push([`${dogName().replace(/^the /, 'The ')}'s costs per year`, 'us']);
    if (Sp.carPrice == null) m.push(['Cost to replace each car', 'us']);
    return m;
  }
  const todoList = (items) => items.map(([t, s]) => `<div class="item" data-go="${s}"><div class="t"><b>${esc(t)}</b></div><span class="chev">›</span></div>`).join('');
  // Low and high price boxes: one filled box counts for both, two blank boxes stay unanswered
  function readRange(root, lowId, highId) {
    const lo = UI.readMoney(root, lowId), hi = UI.readMoney(root, highId);
    if (!(lo > 0) && !(hi > 0)) return [null, null];
    const low = lo > 0 ? lo : hi;
    return [low, Math.max(low, hi)];
  }
  const midpoint = (lo, hi) => lo == null ? null : Math.round((lo + hi) / 2);
  const pickPrice = (current, lo, hi) => lo == null ? null : current == null ? midpoint(lo, hi) : Calc.clamp(num(current), lo, hi);

  // ---------- HOME ----------
  let homeBuilt = false, rafId = null;
  function scenarioMonths() {
    const d = Calc.parseDate(plan.scenario.retireDate) || new Date();
    const now = new Date(); now.setDate(1);
    return Math.max(0, (d.getFullYear() - now.getFullYear()) * 12 + d.getMonth() - now.getMonth());
  }
  function monthsToYM(m) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + m); return d.toISOString().slice(0, 7); }
  function retireLabel(m) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + m); return m === 0 ? 'Today (' + dateShort(d) + ')' : dateLong(d); }
  function agesLabel(dateStr) {
    const d = Calc.parseDate(dateStr) || new Date();
    return plan.people.map((p, i) => `${esc(personName(i))} would be ${ageStr(Calc.ageOn(p.birthdate, d))}`).join(', ');
  }
  function fraLabel(i) { const d = Calc.parseDate(plan.people[i].birthdate); if (!d) return ''; const f = Calc.fullRetirementAge(d.getFullYear()); const y = Math.floor(f), mo = Math.round((f - y) * 12); return mo ? `${y} and ${mo} months` : `${y}`; }

  // Starting ages are kept in whole months so any month from 62 to 70 can be picked
  const ageText = (age) => { const m = Math.round(age * 12), y = Math.floor(m / 12), r = m % 12; return r ? `${y} and ${r} month${r === 1 ? '' : 's'}` : `${y}`; };
  function claimRange(i) {
    const age = Calc.ageOn(plan.people[i].birthdate, new Date());
    return [Math.min(840, Math.max(744, Math.ceil(num(age) * 12))), 840];
  }
  // draft: the plan with amounts typed on the current page but not saved yet
  function claimHelp(i, draft = plan) {
    const p = draft.people[i], sc = plan.scenario, name = esc(personName(i));
    if (num(p.ssCollectingMonthly) > 0) return `<span class="payment">${money(p.ssCollectingMonthly)} a month</span> Already collecting, so this age is not used.`;
    const chosen = num(sc['claimAge' + i], 67), used = Calc.claimAgeUsed(draft, sc, i), moved = used - chosen > 0.06;
    const birth = Calc.parseDate(p.birthdate), full = Calc.fullRetirementAge(birth ? birth.getFullYear() : 1962);
    const amount = Calc.monthlyBenefit(draft, i, used), fullAmount = Calc.monthlyBenefit(draft, i, full);
    const parts = [];
    if (amount > 0) {
      parts.push(`<span class="payment">${money(amount)} a month</span>`);
      const gap = Math.round(fullAmount - amount);
      if (Math.abs(gap) >= 1) parts.push(`That is ${money(Math.abs(gap))} a month ${gap > 0 ? 'less' : 'more'} than starting at ${ageText(full)}, for life.`);
      if (amount > num(p.ssMonthlyFRA) * Calc.ssFactor(birth ? birth.getFullYear() : 1962, used) + 1) parts.push(`This includes extra based on ${esc(personName(1 - i))}'s record.`);
    } else parts.push('<b>Enter the monthly amount at full retirement age (under About Us) to see the payment.</b>');
    if (birth) parts.push(`Checks start around ${dateLong(Calc.addMonths(birth, Math.round(used * 12)))}.`);
    if (moved) parts.push(`${name} would still be working at ${ageText(chosen)}, so the plan starts it at <b>${ageText(used)}</b>.`);
    if (amount > 0) parts.push("In today's dollars.");
    return parts.join(' ');
  }
  // The same starting-age control is used on Home (s), About Us (p) and in setup (w)
  function wireClaims(root, prefix, onChange, getDraft) {
    [0, 1].forEach(i => {
      const el = $(`#${prefix}Claim${i}`, root); if (!el) return;
      const val = $(`#${prefix}Claim${i}Val`, root), sub = $(`#${prefix}Claim${i}Sub`, root);
      const set = (m) => { el.value = m; plan.scenario['claimAge' + i] = +el.value / 12; val.textContent = ageText(+el.value / 12); refresh(); };
      const refresh = () => { sub.innerHTML = claimHelp(i, getDraft ? getDraft() : plan); onChange && onChange(); };
      el.addEventListener('input', () => set(el.value));
      el.addEventListener('change', save);
      root.querySelectorAll(`[data-claim="${i}"]`).forEach(b => b.onclick = () => { set(b.dataset.m); save(); });
      val.addEventListener('click', () => {
        const typed = prompt('Type an age, such as 64 or 64.5:', +(el.value / 12).toFixed(2));
        if (typed == null) return;
        set(Calc.clamp(Math.round(num(String(typed).replace(/[^0-9.]/g, ''), el.value / 12) * 12), +el.min, +el.max)); save();
      });
      if (getDraft) [0, 1].forEach(j => [`SS${j}`, `SSNow${j}`].forEach(id => $('#' + prefix + id, root).addEventListener('input', refresh)));
    });
  }
  function ssDraft(root, prefix) {
    return { ...plan, people: plan.people.map((p, i) => ({ ...p, ssMonthlyFRA: UI.readMoneyOrBlank(root, `${prefix}SS${i}`), ssCollectingMonthly: UI.readMoney(root, `${prefix}SSNow${i}`) })) };
  }
  function ssControl(i, prefix = 's') {
    const p = plan.people[i], sc = plan.scenario;
    const age = Calc.ageOn(p.birthdate, new Date());
    if (num(p.ssCollectingMonthly) > 0) return `<div class="field"><span class="label">${esc(personName(i))}'s Social Security</span><p class="help">Already collecting ${money(p.ssCollectingMonthly)} a month. Yearly raises are added automatically.</p></div>`;
    if (age >= 70) return `<div class="field"><span class="label">${esc(personName(i))}'s Social Security</span><div class="notice warn" style="margin:0">${esc(personName(i))} is already 70. The benefit stops growing at 70, so it should be started right away if it has not been. Enter the monthly amount under About Us once it starts.</div></div>`;
    const [min, max] = claimRange(i), full = Calc.fullRetirementAge((Calc.parseDate(p.birthdate) || new Date(1962, 0, 1)).getFullYear());
    const value = Calc.clamp(Math.round(num(sc['claimAge' + i], 67) * 12), min, max);
    const quick = [[744, '62'], [780, '65'], [Math.round(full * 12), `${ageText(full)} (full)`], [840, '70']].filter(([m]) => m >= min);
    return `<div style="margin-bottom:18px">${UI.sliderField({ id: `${prefix}Claim${i}`, label: `${personName(i)} starts Social Security at`, min, max, step: 1, value, format: m => ageText(m / 12), sub: claimHelp(i) })}
      <div class="choices">${quick.map(([m, l]) => `<button type="button" class="choice" data-claim="${i}" data-m="${m}">${l}</button>`).join('')}</div></div>`;
  }
  function renderHome() {
    const root = $('#screen-home');
    const sc = plan.scenario, H = plan.house, NH = plan.newHome;
    const hasSale = num(H.saleLow) > 0, hasNew = num(NH.priceLow) > 0, ready = !missingItems().length;
    const sMin = Math.max(50000, num(H.saleLow) - 150000), sMax = num(H.saleHigh) + 150000;
    const nMin = Math.max(50000, num(NH.priceLow) - 100000), nMax = num(NH.priceHigh) + 150000;
    sc.salePrice = hasSale ? Calc.clamp(num(sc.salePrice, H.saleGuess), sMin, sMax) : null;
    sc.newHomePrice = hasNew ? Calc.clamp(num(sc.newHomePrice, midpoint(NH.priceLow, NH.priceHigh)), nMin, nMax) : null;
    root.innerHTML = `
      ${plan.settings.setupDone ? '' : `<div class="card good"><h2>Welcome!</h2><p>This planner shows how much you could spend each month if you retire today or on any date you pick. It takes about 10 minutes to set up, and you can change anything later.</p>
        <button class="btn" id="btnStartWizard">Set up our plan (step by step)</button><div class="btn-row"><button class="btn ghost" id="btnSkipWizard">I'll fill things in myself</button></div></div>`}
      <div id="homeResults"></div>
      <div class="card">
        <h2>${ready ? 'Try different choices' : 'Your choices'}</h2>
        <p class="muted">${ready ? 'Slide these around. The numbers above update instantly.' : 'You can set these now. The answer appears once the list above is filled in.'}</p>
        ${UI.sliderField({ id: 'sRetire', label: 'Stop working in', min: 0, max: 180, step: 1, value: scenarioMonths(), format: retireLabel, sub: agesLabel(sc.retireDate) })}
        <div class="choices" id="retireQuick">${[[0, 'Today'], [12, 'In 1 year'], [24, 'In 2 years'], [36, 'In 3 years'], [60, 'In 5 years']].map(([m, l]) => `<button type="button" class="choice" data-m="${m}">${l}</button>`).join('')}</div>
        <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
        <div class="field"><span class="label">The house</span>
        ${UI.choices({ name: 'sellHouse', value: sc.sellHouse !== false ? 'yes' : 'no', options: [{ value: 'yes', label: 'Sell it and move' }, { value: 'no', label: 'Stay where we are' }] })}</div>
        <div id="sellControls" class="${sc.sellHouse === false ? 'hidden' : ''}">
        ${hasSale ? UI.sliderField({ id: 'sSale', label: 'Sell our house for', min: sMin, max: sMax, step: 5000, value: sc.salePrice, format: money, sub: '' }) : ''}
        ${hasSale && H.saleHigh > H.saleLow ? `<div class="choices">${[H.saleLow, H.saleGuess, H.saleHigh].map(v => `<button type="button" class="choice" data-sale="${v}">${money(v)}</button>`).join('')}</div>` : ''}
        <div class="field" style="margin-top:16px"><span class="label">Move to</span>
        ${UI.choices({ name: 'state', value: sc.state, options: [{ value: 'NJ', label: 'New Jersey', sub: 'stay nearby' }, { value: 'SC', label: 'South Carolina', sub: 'lower costs' }, { value: 'FL', label: 'Florida', sub: 'no income tax' }] })}</div>
        ${hasNew ? UI.sliderField({ id: 'sNew', label: 'New home costs', min: nMin, max: nMax, step: 5000, value: sc.newHomePrice, format: money }) : ''}
        </div>
        <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
        <div class="grid-2">${[0, 1].map(i => ssControl(i)).join('')}</div>
      </div>
      <div id="homeCompare"></div>`;
    if ($('#btnStartWizard')) { $('#btnStartWizard').onclick = () => { wizardStep = 0; show('wizard'); }; $('#btnSkipWizard').onclick = () => { plan.settings.setupDone = true; save(); renderHome(); }; }
    // sliders
    const bind = (id, onVal, labelFn, subFn) => {
      if (!$('#' + id)) return; // price sliders appear once a price range is entered
      const el = $('#' + id), val = $('#' + id + 'Val'), sub = $('#' + id + 'Sub');
      el.addEventListener('input', () => { const v = +el.value; val.textContent = labelFn(v); if (sub && subFn) sub.innerHTML = subFn(v); onVal(v); scheduleResults(); });
      el.addEventListener('change', save);
      val.addEventListener('click', () => {
        const typed = prompt('Type a number:', el.value);
        if (typed == null) return; const v = Calc.clamp(num(String(typed).replace(/[^0-9.]/g, ''), +el.value), +el.min, +el.max);
        el.value = v; el.dispatchEvent(new Event('input')); save();
      });
    };
    bind('sRetire', v => { sc.retireDate = monthsToYM(v); }, retireLabel, v => agesLabel(monthsToYM(v)));
    bind('sSale', v => { sc.salePrice = v; }, money, null);
    bind('sNew', v => { sc.newHomePrice = v; }, money, null);
    wireClaims(root, 's', scheduleResults);
    $('#retireQuick').addEventListener('click', e => { const b = e.target.closest('.choice'); if (!b) return; $('#sRetire').value = b.dataset.m; $('#sRetire').dispatchEvent(new Event('input')); save(); });
    root.querySelectorAll('[data-sale]').forEach(b => b.onclick = () => { $('#sSale').value = b.dataset.sale; $('#sSale').dispatchEvent(new Event('input')); save(); });
    UI.wireChoices(root, (name, value) => {
      if (name === 'sellHouse') { sc.sellHouse = value === 'yes'; save(); renderHome(); return; } // staying and selling need different answers
      else if (name === 'state') sc.state = value;
      save(); scheduleResults();
    });
    renderHomeResults();
  }
  function scheduleResults() { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(renderHomeResults); }

  function renderHomeResults() {
    const out = $('#homeResults'); if (!out) return;
    const sc = plan.scenario;
    const missing = missingItems(), extras = blankExtras();
    [0, 1].forEach(i => { const el = $(`#sClaim${i}Sub`); if (el) el.innerHTML = claimHelp(i); }); // also changes with the retirement date
    const wireGo = () => out.querySelectorAll('[data-go]').forEach(el => el.onclick = () => show(el.dataset.go));
    if (missing.length) {
      out.innerHTML = `<div class="card warn"><h2>Still needed</h2><p>Fill these in to see how much you could spend each month. Tap one to go to it.</p>${todoList(missing)}
        ${extras.length ? `<h3 style="margin-top:16px">Also good to add</h3>${todoList(extras)}` : ''}</div>`;
      if ($('#homeCompare')) $('#homeCompare').innerHTML = '';
      wireGo();
      return;
    }
    const h = Calc.headline(plan, sc);
    const T0 = h.T0, ages = h.ages0;
    const months = scenarioMonths();
    const when = months === 0 ? 'retire now' : 'stop working in ' + dateLong(T0);
    const spend = h.spendMonthly;
    const lastText = h.actualSim.ranOutAge == null
      ? `With the spending you entered, your money should last past age ${h.planToAge}.`
      : `With the spending you entered, your savings could run out around age ${h.actualSim.ranOutAge} (${esc(personName(0))}).`;
    const y = h.year1;
    const incomeRows = [];
    plan.people.forEach((p, i) => {
      const claim = Calc.claimAgeUsed(plan, sc, i);
      const startsIn = Math.max(0, claim - ages[i]);
      if (y.ssEach[i] > 0) incomeRows.push([`${personName(i)}'s Social Security`, y.ssEach[i] / 12]);
      else if (num(p.ssMonthlyFRA) > 0) incomeRows.push([`${personName(i)}'s Social Security (starts at ${ageText(claim)}, in about ${Math.ceil(startsIn)} yr${Math.ceil(startsIn) === 1 ? '' : 's'})`, 0]);
      if (y.pensionEach[i] > 0) incomeRows.push([`${personName(i)}'s pension`, y.pensionEach[i] / 12]);
    });
    if (y.wages > 0) incomeRows.push(['Pay from still working', y.wages / 12]);
    incomeRows.push(['From savings and investments', y.fromSavings / 12]);
    const outRows = [['Federal income tax', y.fedTax / 12], [`${RULES.states[h.actualSim.stateCode].name} income tax`, y.stTax / 12], ['Health insurance and medical' + (y.subsidy > 0 ? ' (after estimated help)' : ''), (y.health - y.subsidy) / 12], ['House costs (property tax, insurance, upkeep' + (sc.sellHouse !== false && num(sc.hoaMonthly, plan.newHome.hoaMonthly) ? ', HOA' : '') + ')', y.housing / 12]];
    if (y.car > 0) outRows.push([num(plan.spending.carCount) === 1 ? 'Saving for the next car' : 'Saving for the next cars (2)', y.car / 12]);
    const segs = [
      { label: 'Social Security', value: y.ss / 12, color: 'var(--series-1)' },
      { label: 'Pension / work', value: (y.pension + y.wages) / 12, color: 'var(--series-3)' },
      { label: 'From savings', value: y.fromSavings / 12, color: 'var(--series-2)' }
    ];
    const house = h.house;
    out.innerHTML = `
      <div class="card hero ${h.status === 'neutral' ? '' : h.status}">
        <p class="lead">If you ${when}${ages.every(Number.isFinite) ? ` (${esc(personName(0))} ${ageStr(ages[0])}, ${esc(personName(1))} ${ageStr(ages[1])})` : ''}, you could spend about</p>
        <div class="big">${money(spend)}</div>
        <div class="per">a month on everyday life, travel and ${esc(dogName())}</div>
        <p class="muted" style="margin-top:10px">That is <b>after</b> taxes, health insurance${y.car > 0 ? ', house costs and saving for car replacement' : ' and house costs'}, with the money lasting to age ${h.planToAge}.</p>
        ${h.needMonthly > 0 ? `<div class="pill ${h.status}">${h.status === 'good' ? '✅' : h.status === 'warn' ? '⚠️' : '❌'} ${esc(h.statusText)}: you said you need about ${money(h.needMonthly)} a month</div>` : `<div class="pill neutral">Add what you spend each month under About Us to compare</div>`}
      </div>
      ${extras.length ? `<div class="card warn"><h3>These are blank, so they count as $0 for now:</h3>${todoList(extras)}</div>` : ''}
      <div class="card">
        <h2>Where the money comes from (first year)</h2>
        ${Charts.segbar(segs)}
        ${incomeRows.map(([k, v]) => `<div class="mrow"><span class="k">${esc(k)}</span><span class="v">${money(v)}</span></div>`).join('')}
        <div class="mrow total"><span class="k">Money coming in</span><span class="v">${money((y.ss + y.pension + y.wages + y.fromSavings) / 12)}</span></div>
        ${outRows.map(([k, v]) => `<div class="mrow"><span class="k">${esc(k)}</span><span class="v neg">${v > 0.5 ? '- ' + money(v) : money(0)}</span></div>`).join('')}
        <div class="mrow total"><span class="k">Left to spend each month</span><span class="v pos">${money(spend)}</span></div>
        <p class="tiny" style="margin-top:10px">Savings and investments at retirement: about ${money(h.startTotal)}${sc.sellHouse !== false && house ? ` (includes ${house.cashAdded >= 0 ? money(house.cashAdded) + ' added from the house sale' : money(-house.cashAdded) + ' spent on the new home beyond the sale'})` : ''}. The amount taken from savings in year one is ${y.fromSavings > 0 && h.startTotal > 0 ? (y.fromSavings / h.startTotal * 100).toFixed(1) : '0'}% of that.</p>
      </div>
      ${sc.sellHouse !== false && house ? `<div class="card">
        <h2>The house sale, step by step</h2>
        <div class="mrow"><span class="k">Sale price</span><span class="v">${money(house.price)}</span></div>
        <div class="mrow"><span class="k">Real estate commission (${(house.commissionPct * 100).toFixed(1)}%)</span><span class="v neg">- ${money(house.commission)}</span></div>
        <div class="mrow"><span class="k">NJ transfer fee${house.senior ? ' (senior discount)' : ''}</span><span class="v neg">- ${money(house.rtf)}</span></div>
        <div class="mrow"><span class="k">NJ 1% fee on sales over $1,000,000</span><span class="v ${house.mansion ? 'neg' : ''}">${house.mansion ? '- ' + money(house.mansion) : 'none'}</span></div>
        <div class="mrow"><span class="k">Attorney and closing odds and ends</span><span class="v neg">- ${money(house.attorney)}</span></div>
        ${house.mortgage ? `<div class="mrow"><span class="k">Pay off the mortgage</span><span class="v neg">- ${money(house.mortgage)}</span></div>` : ''}
        ${house.gainTax ? `<div class="mrow"><span class="k">Tax on profit above $500,000</span><span class="v neg">- ${money(house.gainTax)}</span></div>` : `<div class="mrow"><span class="k">Tax on the sale</span><span class="v">${house.basis ? 'none (profit under $500,000)' : 'unknown (add what you paid)'}</span></div>`}
        <div class="mrow total"><span class="k">Cash from the sale</span><span class="v">${money(house.net)}</span></div>
        <div class="mrow"><span class="k">Buy the new home in ${esc(RULES.states[sc.state].name)}</span><span class="v neg">- ${money(house.newHome)}</span></div>
        <div class="mrow"><span class="k">Closing costs and moving</span><span class="v neg">- ${money(house.buyerCosts + house.moving)}</span></div>
        <div class="mrow total"><span class="k">${house.cashAdded >= 0 ? 'Added to savings' : 'Taken from savings'}</span><span class="v ${house.cashAdded >= 0 ? 'pos' : 'neg'}">${money(Math.abs(house.cashAdded))}</span></div>
        ${house.price > 1000000 && house.price < 1060000 ? `<div class="notice warn" style="margin-top:12px">Heads up: the NJ 1% fee applies to the whole price once it is over $1,000,000. Selling for $1,000,000 instead of ${money(house.price)} would cost ${money(house.price - 1000000)} in price but save ${money(house.mansion)} in fees.</div>` : ''}
        <p class="tiny" style="margin-top:8px">Then each year: property tax about ${money(house.newHome * num(sc.propertyTaxRate, RULES.states[sc.state].propertyTaxRate))}, home insurance about ${money(num(sc.homeInsurance, RULES.states[sc.state].homeInsurance))}, upkeep about ${money(house.newHome * RULES.defaults.maintenancePct)}.</p>
      </div>` : ''}
      <div class="card">
        <h2>Will the money last?</h2>
        <p>${lastText}</p>
        <div id="balanceChart"></div>
        <p class="tiny">Savings and investments over time if you spend what you entered (in today's dollars). Hover or touch the chart for details.</p>
      </div>`;
    wireGo();
    // chart
    const rows = h.actualSim.rows;
    const pts = rows.map(r => ({ x: `${r.year}`, y: Math.max(0, r.balanceEnd / r.f), sub: `${personName(0)} ${ageStr(r.ageStart[0] + 1)}, ${personName(1)} ${ageStr(r.ageStart[1] + 1)}: ${moneyK(r.balanceEnd / r.f)} left` }));
    const ranIdx = h.actualSim.ranOutAge == null ? null : rows.findIndex(r => r.shortfall > 1);
    Charts.line($('#balanceChart'), pts, { label: 'Savings over time', markerIndex: ranIdx });
    renderCompare(h);
  }
  // the one or two cars they keep: how many, replacement cost and how often (used in About Us and the setup steps)
  function carFields(prefix) {
    return UI.selectInput({ id: prefix + 'CarCount', label: 'How many cars will you keep?', value: plan.spending.carCount, options: [[1, 'One car'], [2, 'Two cars']] })
      + UI.moneyInput({ id: prefix + 'Car', label: 'Cost to replace each car', value: plan.spending.carPrice, askZero: true, help: 'After trade-in, in today\'s dollars. Enter 0 to leave it out.' })
      + UI.textInput({ id: prefix + 'CarYears', label: 'Replace each car every how many years?', value: String(plan.spending.carEveryYears), type: 'number' });
  }
  function readCar(root, prefix) {
    plan.spending.carCount = UI.readNum(root, prefix + 'CarCount', RULES.defaults.carCount);
    plan.spending.carPrice = UI.readMoneyOrBlank(root, prefix + 'Car');
    const years = UI.readNum(root, prefix + 'CarYears', RULES.defaults.carEveryYears);
    plan.spending.carEveryYears = years >= 1 ? years : RULES.defaults.carEveryYears;
  }
  function dogName() { return plan.spending.dogName || 'the dog'; }

  function renderCompare(h) {
    const box = $('#homeCompare'); if (!box) return;
    const sc = plan.scenario;
    const dates = Calc.compareRetireDates(plan, sc, [0, 12, 24, 36, 60]);
    const states = Calc.compareValues(plan, sc, 'state', ['NJ', 'SC', 'FL']);
    const prices = sc.sellHouse !== false ? Calc.compareValues(plan, sc, 'salePrice', [...new Set([plan.house.saleLow, plan.house.saleGuess, plan.house.saleHigh, sc.salePrice])].sort((a, b) => a - b)) : [];
    const row = (k, v, hi) => `<div class="mrow"><span class="k">${esc(k)}</span><span class="v ${hi ? 'pos' : ''}">${money(v)} / mo</span></div>`;
    // starting ages worth comparing, skipping any that are past or not possible while still working
    const claims = [0, 1].map(i => {
      const p = plan.people[i];
      if (num(p.ssCollectingMonthly) > 0 || Calc.ageOn(p.birthdate, new Date()) >= 70) return '';
      const key = 'claimAge' + i, now = Math.round(Calc.claimAgeUsed(plan, sc, i) * 12) / 12;
      const values = [...new Set([62, 65, 67, 70, now])].sort((a, b) => a - b).filter(v => v === now || Math.abs(Calc.claimAgeUsed(plan, { ...sc, [key]: v }, i) - v) < 0.01);
      return `<h3 style="margin-top:16px">If ${esc(personName(i))} starts Social Security at...</h3>${Calc.compareValues(plan, sc, key, values).map(c => row(ageText(c.value), c.monthly, c.value === now)).join('')}`;
    });
    box.innerHTML = `<div class="card"><h2>What changes the answer most</h2>
      <h3>If you stop working...</h3>${dates.map(d => row(d.months === 0 ? 'Now' : 'In ' + d.months / 12 + (d.months === 12 ? ' year' : ' years') + ' (' + dateShort(d.date) + ')', d.monthly, d.months === scenarioMonths())).join('')}
      ${claims.join('')}
      <h3 style="margin-top:16px">If you live in...</h3>${states.map(s => row(RULES.states[s.value].name, s.monthly, s.value === sc.state)).join('')}
      ${prices.length ? `<h3 style="margin-top:16px">If the house sells for...</h3>${prices.map(p => row(money(p.value), p.monthly, p.value === sc.salePrice)).join('')}` : ''}
      <p class="tiny" style="margin-top:10px">Each line keeps everything else the same as your current choices. The highlighted line is what you have selected now.</p></div>`;
  }

  // ---------- OUR MONEY ----------
  const TYPES = [
    ['401k', '401(k) or 403(b) from work', '🏢'], ['ira', 'Traditional IRA (or rollover IRA)', '🏦'], ['roth', 'Roth IRA or Roth 401(k)', '🌱'],
    ['brokerage', 'Regular investment account (brokerage)', '📈'], ['savings', 'Savings, checking, CDs, money market', '💰'], ['hsa', 'Health Savings Account (HSA)', '🩺'],
    ['annuity', 'Annuity', '📜'], ['pensionlump', 'Pension lump sum (if taking it as cash)', '🏛️'], ['other', 'Something else', '📁']
  ];
  const typeLabel = (t) => (TYPES.find(x => x[0] === t) || TYPES[TYPES.length - 1])[1];
  const typeIcon = (t) => (TYPES.find(x => x[0] === t) || TYPES[TYPES.length - 1])[2];
  const ownerLabel = (o) => o === 2 ? 'Joint' : personName(o);

  function renderMoney() {
    const root = $('#screen-money');
    const b = Calc.bucketize(plan);
    const asOf = latestPriceDate();
    root.innerHTML = `
      <div class="card hero"><p class="lead">All savings and investments today</p><div class="big">${money(b.total)}</div>
        <p class="muted">${plan.accounts.length} account${plan.accounts.length === 1 ? '' : 's'}${asOf ? ` · prices as of ${esc(asOf)}` : ''}</p>
        <div class="btn-row"><button class="btn secondary" id="btnRefresh">🔄 Update prices</button><button class="btn" id="btnAddAcct">＋ Add an account</button></div>
        <p class="tiny" id="priceNote" style="margin-top:10px"></p></div>
      <div class="card">
        <h2>Accounts</h2>
        ${plan.accounts.length ? plan.accounts.map(a => `<div class="item" data-acct="${esc(a.id)}"><div class="ic">${typeIcon(a.type)}</div><div class="t"><b>${esc(a.name || typeLabel(a.type))}</b><span>${esc(ownerLabel(a.owner))} · ${esc(typeLabel(a.type))}${a.holdings && a.holdings.length ? ` · ${a.holdings.length} fund${a.holdings.length === 1 ? '' : 's'}` : ''}</span></div><div class="amt">${money(Calc.accountValue(a))}</div><span class="chev">›</span></div>`).join('')
        : `<p class="muted">No accounts yet. Tap <b>Add an account</b> and enter each 401(k), IRA, brokerage and savings account. You can enter just the balance, or list the funds you own so prices update automatically.</p>`}
      </div>
      <div class="card soft"><h3>By tax type</h3>
        <div class="mrow"><span class="k">Tax-later (401(k), IRA): ${esc(personName(0))}</span><span class="v">${money(b.deferred[0])}</span></div>
        <div class="mrow"><span class="k">Tax-later (401(k), IRA): ${esc(personName(1))}</span><span class="v">${money(b.deferred[1])}</span></div>
        <div class="mrow"><span class="k">Tax-free (Roth, HSA)</span><span class="v">${money(b.roth)}</span></div>
        <div class="mrow"><span class="k">Regular investments</span><span class="v">${money(b.taxable)}</span></div>
        <div class="mrow"><span class="k">Cash and savings</span><span class="v">${money(b.cash)}</span></div>
      </div>`;
    $('#btnAddAcct').onclick = () => openAccount(null);
    $('#btnRefresh').onclick = refreshPrices;
    root.querySelectorAll('[data-acct]').forEach(el => el.onclick = () => openAccount(plan.accounts.find(a => a.id === el.dataset.acct)));
    Prices.loadSnapshot().then(() => { const info = Prices.snapshotInfo(); const n = $('#priceNote'); if (n && info && info.updated) n.textContent = `Automatic price list last refreshed ${info.updated.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })} (${info.count} symbols).`; });
  }
  function latestPriceDate() {
    let latest = null;
    for (const a of plan.accounts) for (const h of a.holdings || []) if (h.priceAsOf && (!latest || h.priceAsOf > latest)) latest = h.priceAsOf;
    return latest ? new Date(latest).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null;
  }
  async function refreshPrices() {
    const btn = $('#btnRefresh'); if (btn) { btn.disabled = true; btn.textContent = 'Updating…'; }
    const hasHoldings = plan.accounts.some(a => a.holdings && a.holdings.length);
    if (!hasHoldings) { UI.toast('No funds or stocks listed yet. Open an account and add the funds you own.'); renderMoney(); return; }
    if (!navigator.onLine) { UI.toast('You are offline. Showing the last saved prices.'); renderMoney(); return; }
    const res = await Prices.refreshAll(plan, plan.settings);
    plan.pricesUpdated = new Date().toISOString(); save();
    let msg = `${res.updated} price${res.updated === 1 ? '' : 's'} updated.`;
    if (res.failed.length) msg += ` Could not find: ${res.failed.join(', ')}. You can type those prices in by hand.`;
    if (res.errors.length) msg += ' ' + res.errors.join('; ');
    UI.toast(msg, 6000);
    renderMoney();
  }

  function openAccount(acct) {
    const isNew = !acct;
    const a = acct ? JSON.parse(JSON.stringify(acct)) : { id: uid(), name: '', owner: 0, type: '401k', balance: 0, cash: 0, holdings: [], mode: 'balance' };
    if (a.mode == null) a.mode = a.holdings && a.holdings.length ? 'holdings' : 'balance';
    const s = UI.sheet(`
      <h2>${isNew ? 'Add an account' : 'Edit account'}</h2>
      <div class="field"><span class="label">Whose account is it?</span>${UI.choices({ name: 'owner', value: a.owner, options: [{ value: 0, label: personName(0) }, { value: 1, label: personName(1) }, { value: 2, label: 'Joint' }] })}</div>
      ${UI.selectInput({ id: 'aType', label: 'What kind of account?', value: a.type, options: TYPES.map(t => [t[0], t[2] + ' ' + t[1]]) })}
      ${UI.textInput({ id: 'aName', label: 'Name (optional)', placeholder: 'e.g. Fidelity 401(k)', value: a.name })}
      <div class="field"><span class="label">How do you want to enter it?</span>${UI.choices({ name: 'mode', value: a.mode, options: [{ value: 'balance', label: 'Just the total balance', sub: 'quick and easy' }, { value: 'holdings', label: 'List the funds I own', sub: 'prices update automatically' }] })}</div>
      <div id="modeBalance" class="${a.mode === 'balance' ? '' : 'hidden'}">${UI.moneyInput({ id: 'aBalance', label: 'Current balance', value: a.balance, help: 'Copy it from your latest statement or the website.' })}</div>
      <div id="modeHoldings" class="${a.mode === 'holdings' ? '' : 'hidden'}">
        <p class="help">For each fund or stock, enter the ticker symbol (it is on your statement, like VFIAX or AAPL) and how many shares you own.</p>
        <div id="holdingsList"></div>
        <button class="btn secondary small" id="btnAddHolding">＋ Add a fund or stock</button>
        ${UI.moneyInput({ id: 'aCash', label: 'Cash sitting in this account (optional)', value: a.cash })}
      </div>
      <div class="btn-row"><button class="btn" id="aSave">Save</button></div>
      <div class="btn-row">${isNew ? '' : '<button class="btn ghost" id="aDelete">Remove this account</button>'}<button class="btn ghost" id="aCancel">Cancel</button></div>`);
    const renderHoldings = () => {
      const list = $('#holdingsList', s);
      list.innerHTML = (a.holdings || []).map((h, i) => `<div class="card soft" style="padding:12px;margin-bottom:10px">
        <div class="row"><div class="field" style="margin:0;flex:1.1"><label>Symbol</label><input class="input sym" data-i="${i}" value="${esc(h.symbol || '')}" placeholder="VFIAX" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase"></div>
        <div class="field" style="margin:0"><label>Shares</label><input class="input shares money" data-i="${i}" inputmode="decimal" value="${h.shares || ''}" placeholder="0"></div>
        <div class="field" style="margin:0"><label>Price</label><div class="money-wrap"><input class="input price money" data-i="${i}" inputmode="decimal" value="${h.price ? Number(h.price).toLocaleString('en-US', { maximumFractionDigits: 2 }) : ''}" placeholder="0.00"></div></div></div>
        <div class="tiny" style="margin-top:8px">${esc(h.name || Prices.knownName(h.symbol) || '')}${h.priceAsOf ? ` · price from ${esc(new Date(h.priceAsOf).toLocaleDateString('en-US'))}${h.priceSource === 'manual' ? ' (typed in)' : ''}` : ''} ${h.shares && h.price ? '· worth ' + money(h.shares * h.price) : ''}</div>
        <div class="row" style="margin-top:8px;justify-content:flex-end"><button type="button" class="btn ghost small lookup" data-i="${i}" style="flex:0 0 auto">Get price</button><button type="button" class="btn ghost small rm" data-i="${i}" aria-label="Remove" style="flex:0 0 auto">Remove</button></div></div>`).join('');
      UI.wireMoneyFormatting(list);
      list.querySelectorAll('.sym').forEach(inp => inp.addEventListener('change', () => { const h = a.holdings[+inp.dataset.i]; h.symbol = Prices.norm(inp.value); h.name = Prices.knownName(h.symbol); renderHoldings(); }));
      list.querySelectorAll('.shares').forEach(inp => inp.addEventListener('change', () => { a.holdings[+inp.dataset.i].shares = num(inp.value.replace(/[^0-9.]/g, '')); renderHoldings(); }));
      list.querySelectorAll('.price').forEach(inp => inp.addEventListener('change', () => { const h = a.holdings[+inp.dataset.i]; h.price = num(inp.value.replace(/[^0-9.]/g, '')); h.priceAsOf = new Date().toISOString(); h.priceSource = 'manual'; renderHoldings(); }));
      list.querySelectorAll('.rm').forEach(b => b.onclick = () => { a.holdings.splice(+b.dataset.i, 1); renderHoldings(); });
      list.querySelectorAll('.lookup').forEach(b => b.onclick = async () => {
        const h = a.holdings[+b.dataset.i]; if (!h.symbol) { UI.toast('Type the symbol first'); return; }
        b.disabled = true; b.textContent = '…';
        const errors = []; const q = await Prices.lookup(h.symbol, plan.settings, errors);
        if (q) { h.price = q.price; h.priceAsOf = q.asOf; h.priceSource = q.source; if (q.name) h.name = q.name; UI.toast(`${h.symbol}: ${money(q.price)}`); }
        else UI.toast(`No automatic price for ${h.symbol}${errors.length ? ' (' + errors[0] + ')' : ''}. Type it in from your statement, or see "Prices" under More.`, 6000);
        renderHoldings();
      });
    };
    renderHoldings();
    UI.wireChoices(s, (name, value) => {
      if (name === 'owner') a.owner = +value;
      if (name === 'mode') { a.mode = value; $('#modeBalance', s).classList.toggle('hidden', value !== 'balance'); $('#modeHoldings', s).classList.toggle('hidden', value !== 'holdings'); }
    });
    $('#btnAddHolding', s).onclick = () => { a.holdings.push({ symbol: '', shares: 0, price: 0 }); renderHoldings(); setTimeout(() => { const last = s.querySelectorAll('.sym'); last[last.length - 1] && last[last.length - 1].focus(); }, 50); };
    $('#aCancel', s).onclick = UI.closeSheet;
    if ($('#aDelete', s)) $('#aDelete', s).onclick = async () => { if (await UI.confirmSheet({ title: 'Remove this account?', text: 'You can always add it back later.', okLabel: 'Remove', danger: true })) { plan.accounts = plan.accounts.filter(x => x.id !== a.id); save(); renderMoney(); } };
    $('#aSave', s).onclick = () => {
      a.type = UI.readText(s, 'aType'); a.name = UI.readText(s, 'aName');
      if (a.mode === 'balance') { a.balance = UI.readMoney(s, 'aBalance'); a.holdings = []; a.cash = 0; }
      else { a.balance = 0; a.cash = UI.readMoney(s, 'aCash'); a.holdings = a.holdings.filter(h => h.symbol); }
      const idx = plan.accounts.findIndex(x => x.id === a.id);
      if (idx >= 0) plan.accounts[idx] = a; else plan.accounts.push(a);
      save(); UI.closeSheet(); renderMoney(); UI.toast('Saved');
    };
  }

  // ---------- HOUSE ----------
  function renderHouse() {
    const root = $('#screen-house');
    const H = plan.house, NH = plan.newHome, sc = plan.scenario;
    const senior = plan.people.some(p => Calc.ageOn(p.birthdate, new Date()) >= 62);
    const table = !(num(H.saleLow) > 0) ? '' : [...new Set([H.saleLow, H.saleGuess, H.saleHigh])].map(p => {
      const c = Calc.homeSale(plan, Object.assign({}, sc, { salePrice: p, newHomePrice: 0 }));
      return `<tr><td class="n">${money(p)}</td><td class="n">${money(c.commission)}</td><td class="n">${money(c.rtf)}</td><td class="n">${money(c.mansion)}</td><td class="n">${money(c.attorney)}</td><td class="n"><b>${money(c.price - c.sellingCosts)}</b></td></tr>`;
    }).join('');
    root.innerHTML = `
      <div class="card"><h2>Our house now</h2>
        <p class="help">Prices vary a lot by neighborhood and by how close you are to the water. Give a low and a high guess; the slider on the Home screen moves between them.</p>
        <div class="row">${UI.moneyInput({ id: 'hLow', label: 'Lowest likely sale price', value: H.saleLow })}${UI.moneyInput({ id: 'hHigh', label: 'Highest likely sale price', value: H.saleHigh })}</div>
        ${UI.moneyInput({ id: 'hMort', label: 'Mortgage still owed (0 if paid off)', value: H.mortgageBalance, askZero: true })}
        ${UI.moneyInput({ id: 'hPaid', label: 'What you originally paid for the house', value: H.purchasePrice, help: 'Needed to figure out the tax on the sale. The first $500,000 of profit is tax-free for a married couple.' })}
        ${UI.moneyInput({ id: 'hImp', label: 'Major improvements over the years (roof, kitchen, additions, etc.)', value: H.improvements, help: 'Every dollar you can document lowers any tax on the profit.' })}
        <p class="help">The next few boxes hold typical 2026 costs. Change them if you get a real quote.</p>
        <div class="row">${UI.textInput({ id: 'hComm', label: 'Agent commission (%)', value: H.commissionPct, inputmode: 'decimal' })}${UI.moneyInput({ id: 'hAtty', label: 'Attorney and closing extras', value: H.attorneyMisc })}</div>
        ${UI.moneyInput({ id: 'hMove', label: 'Moving cost (full-service movers)', value: H.movingCost, help: 'About $4,000 to $7,700 to South Carolina, $9,000 to Florida for a 3 to 4 bedroom house.' })}
        <h3>If you stay instead of selling</h3>
        <div class="row">${UI.moneyInput({ id: 'hTax', label: 'Property tax per year now', value: H.currentPropertyTax })}${UI.moneyInput({ id: 'hIns', label: 'Home insurance per year', value: H.currentInsurance })}</div>
        <div class="row">${UI.moneyInput({ id: 'hHoa', label: 'HOA per month (if any)', value: H.currentHoaMonthly })}${UI.moneyInput({ id: 'hMortPay', label: 'Mortgage payment per month', value: H.currentMortgageMonthly })}</div>
      </div>
      <div class="card"><h2>The next home</h2>
        <p class="help">What price range are you shopping in? The slider on the Home screen moves between these.</p>
        <div class="row">${UI.moneyInput({ id: 'nLow', label: 'Lowest price', value: NH.priceLow })}${UI.moneyInput({ id: 'nHigh', label: 'Highest price', value: NH.priceHigh })}</div>
        ${UI.moneyInput({ id: 'nHoa', label: 'HOA or community fee per month (55+ communities often have one)', value: NH.hoaMonthly })}
        <details class="acc" style="box-shadow:none;border:1px solid var(--line)"><summary><span class="ic">⚙️</span>Fine-tune costs by state (optional)</summary><div class="body">
          <p class="help">We use typical 2026 figures. If you have an actual quote, enter it here and it will be used for the state selected on the Home screen (${esc(RULES.states[sc.state].name)}).</p>
          <div class="row">${UI.textInput({ id: 'nPtr', label: 'Property tax rate (% of price per year)', value: sc.propertyTaxRate != null ? (sc.propertyTaxRate * 100).toFixed(2) : '', placeholder: (RULES.states[sc.state].propertyTaxRate * 100).toFixed(2), inputmode: 'decimal' })}${UI.moneyInput({ id: 'nIns', label: 'Home insurance per year', value: sc.homeInsurance, placeholder: String(RULES.states[sc.state].homeInsurance) })}</div>
          <p class="tiny">Typical: NJ about 2.0% and $1,500; SC about 0.6% and $3,300 (more on the coast); FL about 0.8% and $6,500 (plus flood insurance). Leave blank to use typical numbers.</p>
        </div></details>
        <div class="btn-row"><button class="btn" id="hSave">Save</button></div>
      </div>
      ${table ? `<div class="card"><h2>What selling costs in New Jersey (2026)</h2>
        <div class="scroll-x"><table class="simple"><tr><th class="n">Sale price</th><th class="n">Commission ${num(H.commissionPct, 5)}%</th><th class="n">NJ transfer fee${senior ? ' (senior)' : ''}</th><th class="n">NJ 1% fee</th><th class="n">Attorney etc.</th><th class="n">You keep</th></tr>${table}</table></div>
        <p class="tiny" style="margin-top:8px">Before any mortgage payoff or tax on profit above $500,000. ${senior ? 'The senior transfer-fee discount applies because one of you is 62 or older; make sure the attorney files form RTF-1.' : 'The senior transfer-fee discount (62+) would cut the transfer fee by about two thirds.'} The 1% fee applies only when the price is over $1,000,000.</p>
      </div>` : ''}`;
    UI.wireMoneyFormatting(root);
    $('#hSave').onclick = () => {
      [H.saleLow, H.saleHigh] = readRange(root, 'hLow', 'hHigh');
      H.saleGuess = midpoint(H.saleLow, H.saleHigh);
      H.mortgageBalance = UI.readMoneyOrBlank(root, 'hMort'); H.purchasePrice = UI.readMoney(root, 'hPaid'); H.improvements = UI.readMoney(root, 'hImp');
      H.commissionPct = UI.readNum(root, 'hComm', 5); H.attorneyMisc = UI.readMoney(root, 'hAtty'); H.movingCost = UI.readMoney(root, 'hMove');
      H.currentPropertyTax = UI.readMoney(root, 'hTax'); H.currentInsurance = UI.readMoney(root, 'hIns'); H.currentHoaMonthly = UI.readMoney(root, 'hHoa'); H.currentMortgageMonthly = UI.readMoney(root, 'hMortPay');
      [NH.priceLow, NH.priceHigh] = readRange(root, 'nLow', 'nHigh'); NH.hoaMonthly = UI.readMoney(root, 'nHoa');
      sc.hoaMonthly = NH.hoaMonthly;
      const ptr = UI.readText(root, 'nPtr'); sc.propertyTaxRate = ptr ? num(ptr) / 100 : undefined;
      const ins = UI.readMoney(root, 'nIns'); sc.homeInsurance = ins > 0 ? ins : undefined;
      sc.salePrice = pickPrice(sc.salePrice, H.saleLow, H.saleHigh);
      sc.newHomePrice = pickPrice(sc.newHomePrice, NH.priceLow, NH.priceHigh);
      save(); UI.toast('Saved'); show('home');
    };
  }

  // ---------- ABOUT US ----------
  function renderUs() {
    const root = $('#screen-us');
    const Sp = plan.spending;
    const personCard = (p, i) => `
      <div class="card"><h2>${esc(personName(i))}</h2>
        <div class="row">${UI.textInput({ id: `pName${i}`, label: 'Name', value: p.name })}${UI.textInput({ id: `pBirth${i}`, label: 'Birthday', value: p.birthdate, type: 'date' })}</div>
        <div class="field"><span class="label">Working now?</span>${UI.choices({ name: `working${i}`, value: p.working ? 'yes' : 'no', options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No / already retired' }] })}</div>
        <div id="workFields${i}" class="${p.working ? '' : 'hidden'}">
          <div class="row">${UI.moneyInput({ id: `pSalary${i}`, label: 'Pay per year (before taxes)', value: p.salary })}${UI.moneyInput({ id: `pContrib${i}`, label: 'Added to 401(k)/IRA each year', value: p.contributionAnnual, help: 'Only the new money going in each year, including any employer match. Not the total balance.' })}</div>
          ${UI.selectInput({ id: `pKeep${i}`, label: `Keep working after the retirement date on the Home screen?`, value: p.keepWorkingYears, options: [[0, 'No, stop on that date'], [1, '1 more year'], [2, '2 more years'], [3, '3 more years'], [4, '4 more years'], [5, '5 more years']], help: 'Handy if one of you retires first.' })}
        </div>
        <h3>Social Security</h3>
        <p class="help">Log in at <b>ssa.gov/myaccount</b> and copy the monthly amount shown for your <b>full retirement age</b>${fraLabel(i) ? ` (${fraLabel(i)})` : ''}. If you don't have it yet, tap Estimate.</p>
        <div class="row">${UI.moneyInput({ id: `pSS${i}`, label: 'Monthly benefit at full retirement age (0 if none)', value: p.ssMonthlyFRA, askZero: true })}<button type="button" class="btn secondary small" id="pEst${i}" style="margin-top:10px">Estimate from pay</button></div>
        ${UI.moneyInput({ id: `pSSNow${i}`, label: 'Already collecting? Monthly amount received now (0 if not yet)', value: p.ssCollectingMonthly, help: 'If checks are already coming in, enter the current monthly amount here and the app uses it as is.' })}
        ${ssControl(i, 'p')}
        <h3>Pension (if any)</h3>
        <div class="row">${UI.moneyInput({ id: `pPen${i}`, label: 'Pension per month (0 if none)', value: p.pensionMonthly })}${UI.textInput({ id: `pPenAge${i}`, label: 'Starts at age', value: p.pensionStartAge, inputmode: 'numeric' })}</div>
        <label class="inline-check"><input type="checkbox" id="pPenCola${i}" ${p.pensionCola ? 'checked' : ''}> This pension gets yearly cost-of-living raises (most NJ public and private pensions do not)</label>
        <details class="acc" style="box-shadow:none;border:1px solid var(--line);margin-top:10px"><summary><span class="ic">🩺</span>Health cost details (optional)</summary><div class="body">
          <div class="row">${UI.moneyInput({ id: `pWorkHealth${i}`, label: 'Your share of work health insurance per year', value: p.workHealthAnnual, askZero: true, placeholder: 'blank = typical $3,000' })}${UI.moneyInput({ id: `pPre65${i}`, label: 'Marketplace plan per month before 65 (if you have a quote)', value: p.preMedicareMonthly, placeholder: 'typical by state' })}</div>
          ${UI.moneyInput({ id: `pMed${i}`, label: 'Medicare + supplement per month at 65+ (if you have a quote)', value: p.medicareMonthly, placeholder: 'about $450 to $500' })}
        </div></details>
      </div>`;
    root.innerHTML = `
      ${plan.people.map(personCard).join('')}
      <div class="card"><h2>What we spend</h2>
        <p class="help">Add up a few months of bank and credit card statements. Do <b>not</b> include income taxes, health insurance or house costs (property tax, insurance, HOA, mortgage); the app adds those itself.</p>
        ${UI.moneyInput({ id: 'sEss', label: 'Everyday living per month', value: Sp.essentialsMonthly, help: 'Groceries, utilities, phones, gas, car insurance and repairs, clothes, gifts, eating out, hobbies, everything normal. Leave out buying a car; that is below.' })}
        ${UI.moneyInput({ id: 'sTravel', label: 'Travel per year', value: Sp.travelAnnual, askZero: true, help: 'A 2-week road trip is about $2,500 to $5,000; 10 days in Europe about $7,000 to $10,000 for two. Active couples often budget $10,000 to $20,000 a year.' })}
        <div class="row">${UI.textInput({ id: 'sDogName', label: 'Dog\'s name', value: Sp.dogName || '' })}${UI.moneyInput({ id: 'sDog', label: 'Dog costs per year', value: Sp.dogAnnual, askZero: true, help: 'Food, vet, grooming, boarding: usually $1,500 to $3,000.' })}</div>
        ${carFields('s')}
        ${UI.moneyInput({ id: 'sOther', label: 'Anything else per year (helping kids, big purchases, charity)', value: Sp.otherAnnual })}
        <div class="btn-row"><button class="btn" id="usSave">Save</button></div>
      </div>`;
    wireClaims(root, 'p', null, () => ssDraft(root, 'p'));
    UI.wireMoneyFormatting(root);
    UI.wireChoices(root, (name, value) => { const i = +name.slice(-1); $('#workFields' + i).classList.toggle('hidden', value !== 'yes'); });
    plan.people.forEach((p, i) => {
      $('#pEst' + i).onclick = () => {
        const sal = UI.readMoney(root, 'pSalary' + i);
        if (!sal) { UI.toast('Enter pay per year first'); return; }
        const est = Calc.estimateSSFromSalary(sal);
        $('#pSS' + i).value = est.toLocaleString('en-US'); $('#pSS' + i).dispatchEvent(new Event('input', { bubbles: true }));
        UI.toast(`Rough estimate: ${money(est)} a month at full retirement age (assumes about 35 years of similar pay). Replace it with the real number from ssa.gov when you can.`, 7000);
      };
    });
    $('#usSave').onclick = () => {
      plan.people.forEach((p, i) => {
        p.name = UI.readText(root, 'pName' + i) || (i ? 'Dad' : 'Mom');
        p.birthdate = UI.readText(root, 'pBirth' + i);
        p.working = $('#workFields' + i).classList.contains('hidden') ? false : true;
        p.salary = p.working ? UI.readMoney(root, 'pSalary' + i) : 0;
        p.contributionAnnual = p.working ? UI.readMoney(root, 'pContrib' + i) : 0;
        p.keepWorkingYears = p.working ? UI.readNum(root, 'pKeep' + i, 0) : 0;
        p.ssMonthlyFRA = UI.readMoneyOrBlank(root, 'pSS' + i); p.ssCollectingMonthly = UI.readMoney(root, 'pSSNow' + i);
        p.pensionMonthly = UI.readMoney(root, 'pPen' + i); p.pensionStartAge = UI.readNum(root, 'pPenAge' + i, 65);
        p.pensionCola = $('#pPenCola' + i).checked;
        p.workHealthAnnual = UI.readMoneyOrBlank(root, 'pWorkHealth' + i);
        const pre = UI.readMoney(root, 'pPre65' + i); p.preMedicareMonthly = pre > 0 ? pre : undefined;
        const med = UI.readMoney(root, 'pMed' + i); p.medicareMonthly = med > 0 ? med : undefined;
      });
      plan.spending.essentialsMonthly = UI.readMoney(root, 'sEss'); plan.spending.travelAnnual = UI.readMoneyOrBlank(root, 'sTravel');
      plan.spending.dogAnnual = UI.readMoneyOrBlank(root, 'sDog'); readCar(root, 's'); plan.spending.dogName = UI.readText(root, 'sDogName'); plan.spending.otherAnnual = UI.readMoney(root, 'sOther');
      save(); UI.toast('Saved'); show('home');
    };
  }

  // ---------- ADVICE ----------
  function renderAdvice() {
    const root = $('#screen-advice');
    root.innerHTML = `<div class="card soft"><h2>Advice, in plain English</h2><p class="muted">Tap any topic. Numbers are for 2026 and come from the official sources listed in each section. This is general information, not personal tax or legal advice.</p></div>
      ${ADVICE.map(t => `<details class="acc" id="adv-${t.id}"><summary><span class="ic">${t.icon}</span>${esc(t.title)}</summary><div class="body">${t.body}</div></details>`).join('')}`;
  }

  // ---------- SETTINGS / MORE ----------
  function renderSettings() {
    const root = $('#screen-settings');
    const A = plan.assumptions, S = plan.settings;
    const care = Calc.careLevel(plan);
    root.innerHTML = `
      <div class="card"><h2>How careful should the plan be?</h2>
        ${UI.choices({ name: 'care', value: A.care, options: Object.entries(RULES.careLevels).map(([k, v]) => ({ value: k, label: v.label, sub: `${v.returnPct}% growth, ${v.inflationPct}% inflation, to age ${v.planToAge}` })) })}
        <p class="tiny" style="margin-top:10px">"Balanced" matches what Vanguard and Morningstar expect for the next 10 years. "Very careful" assumes weaker markets, higher inflation and a longer life. Pick Balanced unless you like extra margin.</p>
        <label class="inline-check"><input type="checkbox" id="acaSub" ${A.acaSubsidy !== false ? 'checked' : ''}> Include estimated help with health insurance before 65 (based on your income that year)</label>
      </div>
      <div class="card"><h2>Send this plan to another device</h2>
        <p class="help">Everything is stored only on this device. To use the same plan on a phone or computer, send yourself this link, then open it there.</p>
        <div class="btn-row"><button class="btn" id="btnShare">📲 Send to my phone / computer</button></div>
        <div class="btn-row"><button class="btn secondary" id="btnCopy">Copy the link</button></div>
        <h3 style="margin-top:18px">Backup file</h3>
        <div class="btn-row"><button class="btn secondary" id="btnExport">⬇️ Save a backup file</button><label class="btn secondary" style="cursor:pointer">⬆️ Restore from a file<input type="file" id="fileImport" accept="application/json,.json" hidden></label></div>
      </div>
      <div class="card"><h2>Prices for your investments</h2>
        <p class="help">The app first checks a price list that is refreshed automatically a few times a day (see the README for how it is kept up to date). If a fund is not on that list, it can use these free services. Each takes a minute to sign up for and gives you a key to paste here. Keys are stored only on this device.</p>
        ${UI.textInput({ id: 'kFinnhub', label: 'Finnhub key (stocks and ETFs, live)', value: S.finnhubKey, placeholder: 'free at finnhub.io/register' })}
        ${UI.textInput({ id: 'kAV', label: 'Alpha Vantage key (mutual funds, once a day)', value: S.avKey, placeholder: 'free at alphavantage.co/support/#api-key' })}
        <div class="btn-row"><button class="btn" id="btnSaveKeys">Save keys</button></div>
        <p class="tiny">Prices from Alpha Vantage are limited to 25 lookups a day on the free plan, so the app remembers each fund's price for a day. You can always type a price in by hand.</p>
      </div>
      <div class="card"><h2>Put this app on your iPhone</h2>
        <ol><li>Open this page in <b>Safari</b> on the iPhone.</li><li>Tap the <b>Share</b> button (the square with an arrow at the bottom).</li><li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>
        <p class="tiny">It then opens like a regular app and works without internet. Use "Send to my phone" above to move your numbers over.</p>
      </div>
      <div class="card"><h2>Text size</h2>
        ${UI.choices({ name: 'textSize', value: S.textSize || 'normal', options: [{ value: 'normal', label: 'Normal' }, { value: 'large', label: 'Large' }, { value: 'xlarge', label: 'Extra large' }] })}
      </div>
      <div class="card"><h2>Start over</h2><p class="help">Erases everything you entered on this device.</p><div class="btn-row"><button class="btn danger" id="btnReset">Erase and start over</button></div>
        <p class="tiny" style="margin-top:14px">Our Retirement Plan · rules and prices for tax year ${RULES.taxYear} · nothing you enter leaves this device.</p></div>`;
    UI.wireChoices(root, (name, value) => {
      if (name === 'care') { A.care = value; UI.toast('Plan updated'); }
      if (name === 'textSize') { S.textSize = value; applyTextSize(); }
      save();
    });
    $('#acaSub').onchange = (e) => { A.acaSubsidy = e.target.checked; save(); };
    $('#btnSaveKeys').onclick = () => { S.finnhubKey = UI.readText(root, 'kFinnhub'); S.avKey = UI.readText(root, 'kAV'); save(); UI.toast('Keys saved'); };
    $('#btnShare').onclick = async () => {
      const url = shareUrl();
      if (navigator.share) { try { await navigator.share({ title: 'Our Retirement Plan', text: 'Open this link to load our retirement plan:', url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      copyLink(url);
    };
    $('#btnCopy').onclick = () => copyLink(shareUrl());
    $('#btnExport').onclick = () => {
      const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'retirement-plan-backup.json'; a.click();
    };
    $('#fileImport').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { const p = JSON.parse(await f.text()); if (!p.people) throw new Error('bad'); if (await UI.confirmSheet({ title: 'Replace the plan on this device?', text: 'The numbers in the file will replace what is here now.', okLabel: 'Replace' })) { plan = migrate(Object.assign(defaultPlan(), p)); save(); UI.toast('Plan restored'); show('home'); } }
      catch (err) { UI.toast('That file is not a plan backup'); }
    };
    $('#btnReset').onclick = async () => { if (await UI.confirmSheet({ title: 'Erase everything?', text: 'This cannot be undone. Save a backup first if you want to keep it.', okLabel: 'Erase', danger: true })) { localStorage.removeItem(KEY); plan = defaultPlan(); save(); show('home'); } };
  }
  async function copyLink(url) {
    try { await navigator.clipboard.writeText(url); UI.toast('Link copied. Paste it into a text or email to yourself, then open it on the other device.', 6000); }
    catch (e) { UI.sheet(`<h2>Copy this link</h2><p class="help">Select all of it and copy, then open it on the other device.</p><textarea class="input" rows="6" readonly>${esc(url)}</textarea><div class="btn-row"><button class="btn" id="copyDone">Done</button></div>`); $('#copyDone').onclick = UI.closeSheet; }
  }

  // ---------- WIZARD ----------
  let wizardStep = 0;
  const WSTEPS = [
    { title: 'Let\'s set up your plan', body: () => `<p>We will ask a few simple questions. Nothing here is set in stone; every number can be changed later, and the Home screen lets you play "what if" with sliders.</p><p>Have handy, if you can: a recent 401(k) or IRA statement, your Social Security statement (ssa.gov), and a rough idea of what you spend each month.</p><p>Everything you type stays on this device.</p>`, save: () => {} },
    { title: 'Who is retiring?', body: () => `<div class="row">${UI.textInput({ id: 'wName0', label: 'First person', value: plan.people[0].name })}${UI.textInput({ id: 'wBirth0', label: 'Birthday', value: plan.people[0].birthdate, type: 'date' })}</div><div class="row">${UI.textInput({ id: 'wName1', label: 'Second person', value: plan.people[1].name })}${UI.textInput({ id: 'wBirth1', label: 'Birthday', value: plan.people[1].birthdate, type: 'date' })}</div><p class="help">Birthdays decide Social Security ages, Medicare at 65, and when required withdrawals start.</p>`,
      save: (r) => { [0, 1].forEach(i => { plan.people[i].name = UI.readText(r, 'wName' + i) || (i ? 'Dad' : 'Mom'); plan.people[i].birthdate = UI.readText(r, 'wBirth' + i); }); } },
    { title: 'Work and pay', body: () => plan.people.map((p, i) => `<h3>${esc(personName(i))}</h3><div class="row">${UI.moneyInput({ id: 'wSal' + i, label: 'Pay per year (0 if not working)', value: p.salary })}${UI.moneyInput({ id: 'wCon' + i, label: 'Added to 401(k)/IRA each year (not the total)', value: p.contributionAnnual })}</div>`).join('') + `<p class="help">For the 401(k)/IRA box, enter only the new money going in each year, including any employer match. The total balance comes later. This only matters for the years before you retire.</p>`,
      save: (r) => { [0, 1].forEach(i => { const p = plan.people[i]; p.salary = UI.readMoney(r, 'wSal' + i); p.contributionAnnual = UI.readMoney(r, 'wCon' + i); p.working = p.salary > 0; }); } },
    { title: 'Social Security', body: () => `<p class="help">Each of you can see your estimate at <b>ssa.gov/myaccount</b> (free account). Enter the monthly amount at <b>full retirement age</b>. Not sure? Tap Estimate and we will guess from pay; fix it later. Then slide to pick <b>when each of you starts</b> and see the payment.</p>` + plan.people.map((p, i) => `<div class="row">${UI.moneyInput({ id: 'wSS' + i, label: `${personName(i)}: monthly at full retirement age (0 if none)`, value: p.ssMonthlyFRA, askZero: true })}<button type="button" class="btn secondary small" data-est="${i}" style="margin-top:10px">Estimate</button></div>${UI.moneyInput({ id: 'wSSNow' + i, label: `${personName(i)}: already collecting? Amount per month now (0 if not yet)`, value: p.ssCollectingMonthly })}${ssControl(i, 'w')}`).join(''),
      save: (r) => { [0, 1].forEach(i => { plan.people[i].ssMonthlyFRA = UI.readMoneyOrBlank(r, 'wSS' + i); plan.people[i].ssCollectingMonthly = UI.readMoney(r, 'wSSNow' + i); }); },
      after: (r) => { wireClaims(r, 'w', null, () => ssDraft(r, 'w')); r.querySelectorAll('[data-est]').forEach(b => b.onclick = () => { const i = +b.dataset.est; const sal = plan.people[i].salary; if (!sal) { UI.toast('No pay entered for ' + personName(i) + ' on the previous step'); return; } const box = $('#wSS' + i, r); box.value = Calc.estimateSSFromSalary(sal).toLocaleString('en-US'); box.dispatchEvent(new Event('input', { bubbles: true })); UI.toast('Rough estimate filled in'); }); } },
    { title: 'Pensions', body: () => `<p class="help">Most people do not have one. If either of you does (for example a NJ state, teacher, union or company pension), enter the monthly amount you expect and the age it starts.</p>` + plan.people.map((p, i) => `<div class="row">${UI.moneyInput({ id: 'wPen' + i, label: `${personName(i)}: pension per month`, value: p.pensionMonthly })}${UI.textInput({ id: 'wPenAge' + i, label: 'Starts at age', value: p.pensionStartAge, inputmode: 'numeric' })}</div>`).join(''),
      save: (r) => { [0, 1].forEach(i => { plan.people[i].pensionMonthly = UI.readMoney(r, 'wPen' + i); plan.people[i].pensionStartAge = UI.readNum(r, 'wPenAge' + i, 65); }); } },
    { title: 'Savings and investments', body: () => `<p class="help">Enter today's balance for each. Leave anything at 0 that does not apply. Later, under Our Money, you can list the actual funds so prices update automatically.</p>
        <div class="row">${UI.moneyInput({ id: 'w401_0', label: `${personName(0)}: 401(k)/403(b) + IRA`, value: sumType(0, ['401k', 'ira']) })}${UI.moneyInput({ id: 'w401_1', label: `${personName(1)}: 401(k)/403(b) + IRA`, value: sumType(1, ['401k', 'ira']) })}</div>
        <div class="row">${UI.moneyInput({ id: 'wRoth', label: 'Roth IRAs (both)', value: sumType(null, ['roth']) })}${UI.moneyInput({ id: 'wBrok', label: 'Regular investment accounts', value: sumType(null, ['brokerage']) })}</div>
        ${UI.moneyInput({ id: 'wCash', label: 'Savings, checking, CDs', value: sumType(null, ['savings']) })}`,
      save: (r) => {
        const setSimple = (name, owner, type, v) => { const ex = plan.accounts.find(a => a.wizard === name); if (v > 0) { if (ex) { ex.balance = v; ex.holdings = []; } else plan.accounts.push({ id: uid(), wizard: name, name, owner, type, balance: v, cash: 0, holdings: [] }); } else if (ex) plan.accounts = plan.accounts.filter(a => a !== ex); };
        if (!plan.accounts.some(a => !a.wizard)) {
          setSimple(`${personName(0)}'s 401(k) / IRA`, 0, '401k', UI.readMoney(r, 'w401_0')); setSimple(`${personName(1)}'s 401(k) / IRA`, 1, '401k', UI.readMoney(r, 'w401_1'));
          setSimple('Roth IRAs', 2, 'roth', UI.readMoney(r, 'wRoth')); setSimple('Investment account', 2, 'brokerage', UI.readMoney(r, 'wBrok')); setSimple('Savings and cash', 2, 'savings', UI.readMoney(r, 'wCash'));
        }
      } },
    { title: 'Your house', body: () => `<p class="help">Give a low and a high guess; you can slide between them on the Home screen.</p><div class="row">${UI.moneyInput({ id: 'wLow', label: 'Lowest likely sale price', value: plan.house.saleLow })}${UI.moneyInput({ id: 'wHigh', label: 'Highest likely sale price', value: plan.house.saleHigh })}</div>${UI.moneyInput({ id: 'wMort', label: 'Mortgage still owed (0 if paid off)', value: plan.house.mortgageBalance, askZero: true })}<div class="row">${UI.moneyInput({ id: 'wPaid', label: 'What you paid for it', value: plan.house.purchasePrice })}${UI.moneyInput({ id: 'wImp', label: 'Major improvements since', value: plan.house.improvements })}</div>`,
      save: (r) => { const H = plan.house; [H.saleLow, H.saleHigh] = readRange(r, 'wLow', 'wHigh'); H.saleGuess = midpoint(H.saleLow, H.saleHigh); plan.scenario.salePrice = H.saleGuess; H.mortgageBalance = UI.readMoneyOrBlank(r, 'wMort'); H.purchasePrice = UI.readMoney(r, 'wPaid'); H.improvements = UI.readMoney(r, 'wImp'); } },
    { title: 'The next home', body: () => `<div class="field"><span class="label">Where are you leaning?</span>${UI.choices({ name: 'wState', value: plan.scenario.state, options: [{ value: 'NJ', label: 'New Jersey' }, { value: 'SC', label: 'South Carolina' }, { value: 'FL', label: 'Florida' }] })}</div><p class="help">Price range you would shop in:</p><div class="row">${UI.moneyInput({ id: 'wNLow', label: 'Lowest', value: plan.newHome.priceLow })}${UI.moneyInput({ id: 'wNHigh', label: 'Highest', value: plan.newHome.priceHigh })}</div>`,
      save: (r) => { const NH = plan.newHome; [NH.priceLow, NH.priceHigh] = readRange(r, 'wNLow', 'wNHigh'); plan.scenario.newHomePrice = midpoint(NH.priceLow, NH.priceHigh); },
      after: (r) => UI.wireChoices(r, (n, v) => { plan.scenario.state = v; }) },
    { title: 'What you spend', body: () => `<p class="help">Look at a few months of statements. Do <b>not</b> include income taxes, health insurance or house costs (we add those).</p>${UI.moneyInput({ id: 'wEss', label: 'Everyday living per month', value: plan.spending.essentialsMonthly, help: 'Groceries, utilities, phones, gas, car insurance and repairs, clothes, gifts, fun. Leave out buying a car; that is below.' })}${UI.moneyInput({ id: 'wTravel', label: 'Travel per year', value: plan.spending.travelAnnual, askZero: true, help: 'Active couples often budget $10,000 to $20,000.' })}${UI.moneyInput({ id: 'wDog', label: 'Dog costs per year', value: plan.spending.dogAnnual, askZero: true, help: 'Food, vet, grooming, boarding: usually $1,500 to $3,000.' })}${carFields('w')}`,
      save: (r) => { plan.spending.essentialsMonthly = UI.readMoney(r, 'wEss'); plan.spending.travelAnnual = UI.readMoneyOrBlank(r, 'wTravel'); plan.spending.dogAnnual = UI.readMoneyOrBlank(r, 'wDog'); readCar(r, 'w'); } },
    { title: 'Answers saved', body: () => missingItems().length ? `<p>Your answers are saved. The Home screen lists what is still needed:</p><ul>${missingItems().map(([t]) => `<li>${esc(t)}</li>`).join('')}</ul><p>Fill those in when you have them and the monthly amount will appear.</p>` : `<p>Your plan is ready. The Home screen shows how much you could spend each month, and sliders let you try different retirement dates, house prices and states.</p><p>Next steps when you have time: list the actual funds in each account (Our Money) so prices update, and read the Advice section, starting with "Start here".</p>`, save: () => {} }
  ];
  function sumType(owner, types) { return plan.accounts.filter(a => a.wizard && types.includes(a.type) && (owner == null || a.owner === owner)).reduce((s, a) => s + Calc.accountValue(a), 0); }
  function renderWizard() {
    const root = $('#screen-wizard');
    const st = WSTEPS[wizardStep];
    root.innerHTML = `<div class="card wizard"><div class="progress">${WSTEPS.map((_, i) => `<i class="${i <= wizardStep ? 'done' : ''}"></i>`).join('')}</div><h2>${esc(st.title)}</h2><div id="wBody">${st.body()}</div>
      <div class="nav">${wizardStep > 0 ? '<button class="btn ghost" id="wBack">Back</button>' : '<button class="btn ghost" id="wQuit">Not now</button>'}<button class="btn" id="wNext">${wizardStep === WSTEPS.length - 1 ? 'Go to Home' : 'Next'}</button></div></div>`;
    UI.wireMoneyFormatting(root);
    st.after && st.after(root);
    const commit = () => { st.save(root); save(); };
    $('#wNext').onclick = () => { commit(); if (wizardStep === WSTEPS.length - 1) { plan.settings.setupDone = true; save(); show('home'); } else { wizardStep++; renderWizard(); window.scrollTo(0, 0); } };
    if ($('#wBack')) $('#wBack').onclick = () => { commit(); wizardStep--; renderWizard(); };
    if ($('#wQuit')) $('#wQuit').onclick = () => { plan.settings.setupDone = true; save(); show('home'); };
  }

  // ---------- init ----------
  function handleIncomingLink() {
    const m = location.hash.match(/^#plan=([A-Za-z0-9_\-]+)/);
    if (!m) return false;
    try {
      const incoming = migrate(Object.assign(defaultPlan(), decodePlan(m[1])));
      history.replaceState(null, '', location.pathname + location.search);
      const hasData = plan.accounts.length || plan.people.some(p => p.birthdate);
      const apply = () => { plan = incoming; plan.settings.setupDone = true; save(); UI.toast('Plan loaded on this device'); show('home'); };
      if (!hasData) apply();
      else UI.confirmSheet({ title: 'Load the plan from this link?', text: 'It will replace the numbers already on this device.', okLabel: 'Load it' }).then(ok => ok && apply());
      return true;
    } catch (e) { UI.toast('That link did not contain a valid plan'); return false; }
  }
  applyTextSize();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  window.addEventListener('hashchange', () => handleIncomingLink());
  handleIncomingLink();
  if (!plan.settings.setupDone && !plan.accounts.length && !plan.people.some(p => p.birthdate)) { show('home'); } else show('home');
  Prices.loadSnapshot();
  window.RetirementApp = { get plan() { return plan; }, save, show, render };
})();
