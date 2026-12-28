/* Calculation engine. Pure functions, no DOM. All money in dollars.
   "today's dollars" = before inflation; the simulation works in nominal dollars and
   converts back where it reports. */
const Calc = (() => {
  const R = RULES;

  // ---------- small helpers ----------
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const num = (x, d = 0) => { const n = parseFloat(x); return Number.isFinite(n) ? n : d; };

  function parseDate(s) {
    if (!s) return null;
    if (s instanceof Date) return s;
    const m = String(s).match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?/);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : 1);
  }
  function yearsBetween(a, b) { // fractional years from a to b
    return (b - a) / (365.2425 * 24 * 3600 * 1000);
  }
  function ageOn(birth, date) { const b = parseDate(birth); return b ? yearsBetween(b, date) : NaN; }
  function addMonths(d, m) { const x = new Date(d); x.setMonth(x.getMonth() + m); return x; }
  function monthLabel(d) { return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); }

  function progressiveTax(income, brackets) {
    let tax = 0, lower = 0;
    for (const [upper, rate] of brackets) {
      if (income <= lower) break;
      tax += (Math.min(income, upper) - lower) * rate;
      lower = upper;
    }
    return Math.max(0, tax);
  }
  function marginalRate(income, brackets) {
    for (const [upper, rate] of brackets) if (income <= upper) return rate;
    return brackets[brackets.length - 1][1];
  }

  // ---------- Social Security ----------
  function fullRetirementAge(birthYear) {
    if (birthYear <= 1937) return 65;
    if (birthYear <= 1942) return 65 + (birthYear - 1937) * 2 / 12;
    if (birthYear <= 1954) return 66;
    if (birthYear <= 1959) return 66 + (birthYear - 1954) * 2 / 12;
    return 67;
  }
  // multiplier on the full (FRA) benefit for claiming at a given age
  function ssFactor(birthYear, claimAge) {
    const fra = fullRetirementAge(birthYear);
    const months = Math.round((claimAge - fra) * 12);
    if (months === 0) return 1;
    if (months < 0) {
      const early = -months;
      const first = Math.min(early, 36), rest = Math.max(0, early - 36);
      return 1 - first * (5 / 9) / 100 - rest * (5 / 12) / 100;
    }
    const late = Math.min(months, Math.round((70 - fra) * 12));
    return 1 + late * (2 / 3) / 100;
  }
  // spousal benefit reduction when claimed early (25/36 of 1% for 36 months, then 5/12 of 1%)
  function spousalFactor(birthYear, claimAge) {
    const fra = fullRetirementAge(birthYear);
    const months = Math.round((fra - claimAge) * 12);
    if (months <= 0) return 1;
    const first = Math.min(months, 36), rest = Math.max(0, months - 36);
    return 1 - first * (25 / 36) / 100 - rest * (5 / 12) / 100;
  }
  // very rough estimate of the full-retirement-age monthly benefit from current salary
  function estimateSSFromSalary(annualSalary, yearsWorked = 35) {
    const S = R.socialSecurity;
    const capped = Math.min(num(annualSalary), 184500);
    const aime = (capped * Math.min(yearsWorked, 35) / 35) / 12;
    const pia = 0.9 * Math.min(aime, S.bend1)
      + 0.32 * clamp(aime - S.bend1, 0, S.bend2 - S.bend1)
      + 0.15 * Math.max(0, aime - S.bend2);
    return Math.round(pia);
  }

  // ---------- Taxes ----------
  // ages: integer ages attained during the tax year; year: calendar year
  function federalTax({ ordinary = 0, ltcg = 0, ss = 0, ages = [60, 60], year = R.taxYear }) {
    const F = R.federal;
    const provisional = ordinary + ltcg + 0.5 * ss;
    let taxableSS = 0;
    if (provisional > F.ssBase2) {
      taxableSS = Math.min(0.85 * ss, 0.85 * (provisional - F.ssBase2) + Math.min(0.5 * ss, 0.5 * (F.ssBase2 - F.ssBase1)));
    } else if (provisional > F.ssBase1) {
      taxableSS = Math.min(0.5 * ss, 0.5 * (provisional - F.ssBase1));
    }
    const agi = ordinary + ltcg + taxableSS;
    const over65 = ages.filter(a => a >= 65).length;
    let deduction = F.standardDeductionMFJ + over65 * F.extraDeduction65;
    if (year <= F.seniorBonusLastYear) {
      const bonus = Math.max(0, over65 * F.seniorBonusDeduction - F.seniorBonusPhaseoutRate * Math.max(0, agi - F.seniorBonusPhaseoutStartMFJ));
      deduction += bonus;
    }
    const taxable = Math.max(0, agi - deduction);
    const gainsTaxable = Math.min(ltcg, taxable);
    const ordTaxable = taxable - gainsTaxable;
    let tax = progressiveTax(ordTaxable, F.brackets);
    // capital gains stack on top of ordinary income
    let lower = 0;
    for (const [upper, rate] of F.ltcg) {
      const lo = Math.max(lower, ordTaxable), hi = Math.min(upper, taxable);
      if (hi > lo) tax += (hi - lo) * rate;
      lower = upper;
    }
    tax += F.niitRate * Math.min(ltcg, Math.max(0, agi - F.niitThresholdMFJ));
    return { tax: Math.max(0, tax), agi, taxableSS, taxable, deduction };
  }

  function stateTax(stateCode, { ordinary = 0, ltcg = 0, retirementIncome = 0, retirementEach = null, ss = 0, ages = [60, 60], propertyTax = 0, federalAGI = 0 }) {
    const S = R.states[stateCode];
    if (!S || !S.incomeTax) return 0;
    if (stateCode === 'NJ') {
      const totalIncome = ordinary + ltcg; // NJ does not tax Social Security
      let exclusion = 0;
      const bothOver62 = ages.every(a => a >= 62);
      if (bothOver62 || ages.some(a => a >= 62)) {
        const E = S.pensionExclusion;
        if (totalIncome <= E.full) exclusion = Math.min(retirementIncome, E.maxFull);
        else if (totalIncome <= E.half) exclusion = 0.5 * retirementIncome;
        else if (totalIncome <= E.quarter) exclusion = 0.25 * retirementIncome;
      }
      const exemptions = ages.length * S.personalExemption + ages.filter(a => a >= 65).length * 1000;
      const ptDeduction = Math.min(propertyTax, 15000);
      const taxable = Math.max(0, totalIncome - exclusion - exemptions - ptDeduction);
      return progressiveTax(taxable, S.brackets);
    }
    if (stateCode === 'SC') {
      const each = retirementEach || ages.map(() => retirementIncome / ages.length);
      let deductions = S.capitalGainDeduction * ltcg;
      ages.forEach((age, i) => {
        const cap = age >= 65 ? S.retirementDeduction.from65 : S.retirementDeduction.under65;
        const retirement = Math.min(num(each[i]), cap);
        deductions += retirement + (age >= 65 ? Math.max(0, S.age65Deduction - retirement) : 0);
      });
      const D = S.incomeAdjustedDeduction;
      deductions += D.mfj * (1 - clamp((federalAGI - D.start) / D.range, 0, 1));
      return progressiveTax(Math.max(0, ordinary + ltcg - deductions), S.brackets); // Social Security is not taxed
    }
    return 0;
  }

  // ---------- Selling the NJ house ----------
  function realtyTransferFee(price, senior) {
    const sched = senior ? R.njSale.rtfSenior : R.njSale.rtfStandard;
    let fee = 0, lower = 0;
    for (const [upper, per500] of sched) {
      if (price <= lower) break;
      fee += Math.ceil((Math.min(price, upper) - lower) / 500) * per500;
      lower = upper;
    }
    return fee;
  }
  function mansionTax(price) {
    const N = R.njSale;
    if (price <= N.mansionTaxThreshold) return 0;
    for (const [upper, rate] of N.mansionTaxTiers) if (price <= upper) return price * rate;
    return price * N.mansionTaxTiers[N.mansionTaxTiers.length - 1][1];
  }
  function homeSale(plan, scenario) {
    const H = plan.house || {}, N = R.njSale;
    const price = num(scenario.salePrice, num(H.saleGuess, 1100000));
    const commissionPct = num(H.commissionPct, R.defaults.commissionPct) / 100;
    const commission = price * commissionPct;
    const senior = (plan.people || []).some(p => ageOn(p.birthdate, scenarioDate(scenario)) >= 62);
    const rtf = realtyTransferFee(price, senior);
    const mansion = mansionTax(price);
    const attorney = num(H.attorneyMisc, N.attorneyAndMisc);
    const mortgage = num(H.mortgageBalance, 0);
    const sellingCosts = commission + rtf + mansion + attorney;
    const basis = num(H.purchasePrice, 0) + num(H.improvements, 0);
    const gain = Math.max(0, price - sellingCosts - basis);
    const taxableGain = basis > 0 ? Math.max(0, gain - R.federal.homeSaleExclusionMFJ) : 0;
    // tax on any gain above the $500,000 exclusion: federal 15%-20% + NJ (treated as ordinary income there)
    const gainTax = taxableGain > 0 ? taxableGain * 0.15 + progressiveTax(taxableGain, R.states.NJ.brackets) : 0;
    const net = price - sellingCosts - mortgage - gainTax;
    const exitTaxPrepay = scenario.state !== 'NJ' ? Math.max(price * N.exitTaxPrepayPct, 0) : 0; // refunded at tax time
    // buying the next place
    const stateCfg = R.states[scenario.state] || R.states.NJ;
    const newHome = num(scenario.newHomePrice, 0);
    const buyerCosts = newHome * stateCfg.buyerClosingPct;
    const moving = num(H.movingCost, R.defaults.movingCost);
    const cashAdded = net - newHome - buyerCosts - moving;
    return { price, commission, commissionPct, rtf, senior, mansion, attorney, mortgage, sellingCosts, basis, gain, taxableGain, gainTax, net, exitTaxPrepay, newHome, buyerCosts, moving, cashAdded };
  }

  // ---------- Accounts ----------
  const TAX_BUCKET = {
    '401k': 'deferred', '403b': 'deferred', '457': 'deferred', 'ira': 'deferred', 'sep': 'deferred', 'annuity': 'deferred', 'pensionlump': 'deferred',
    'roth': 'roth', 'roth401k': 'roth', 'hsa': 'roth',
    'brokerage': 'taxable', 'savings': 'cash', 'cd': 'cash', 'checking': 'cash', 'cash': 'cash', 'other': 'taxable'
  };
  function accountValue(a) {
    let v = num(a.cash, 0);
    if (a.holdings && a.holdings.length) {
      for (const h of a.holdings) v += num(h.shares) * num(h.price);
    } else {
      v += num(a.balance, 0);
    }
    return v;
  }
  function bucketize(plan) {
    const b = { taxable: 0, cash: 0, roth: 0, deferred: [0, 0], total: 0 };
    for (const a of plan.accounts || []) {
      const v = accountValue(a);
      const t = TAX_BUCKET[a.type] || 'taxable';
      if (t === 'deferred') b.deferred[a.owner === 1 ? 1 : 0] += v;
      else b[t] += v;
      b.total += v;
    }
    return b;
  }

  // ---------- Scenario helpers ----------
  function scenarioDate(scenario) {
    const d = parseDate(scenario.retireDate);
    return d || new Date();
  }
  function careLevel(plan) {
    const key = (plan.assumptions && plan.assumptions.care) || 'balanced';
    const base = R.careLevels[key] || R.careLevels.balanced;
    const A = plan.assumptions || {};
    return {
      key,
      returnPct: num(A.returnPct, base.returnPct),
      inflationPct: num(A.inflationPct, base.inflationPct),
      planToAge: num(A.planToAge, base.planToAge),
      cushionPct: base.cushionPct
    };
  }

  // Healthcare cost for one person for one simulation year (nominal), before any subsidy
  function healthCostPerson(p, ageStart, stateCode, inflFactor, healthFactor, working) {
    const S = R.states[stateCode] || R.states.NJ;
    const preShare = clamp(65 - ageStart, 0, 1); // share of the year before Medicare
    const postShare = 1 - preShare;
    let pre = 0, post = 0, benchmark = 0;
    if (preShare > 0) {
      if (working) {
        pre = num(p.workHealthAnnual, 3000) * inflFactor * preShare;
      } else {
        const ageAdj = ageStart >= 60 ? 1 : ageStart >= 55 ? 0.82 : 0.65;
        const prem = num(p.preMedicareMonthly, S.acaPremium60 * ageAdj) * 12;
        benchmark = prem * healthFactor * preShare;
        pre = benchmark + R.preMedicare.oopExtraPerYear * healthFactor * preShare;
      }
    }
    if (postShare > 0) {
      const M = R.medicare;
      const monthly = num(p.medicareMonthly, M.partB2026 + M.partDAvg + S.medigapG65);
      post = (monthly * 12 + M.oopExtraPerYear) * healthFactor * postShare;
    }
    return { total: pre + post, benchmark, eligibleForSubsidy: preShare > 0 && !working };
  }
  // Marketplace premium help (post-2025 rules): benchmark premium capped at a share of income up to 400% of poverty level
  function acaSubsidy(magi, benchmarkTotal) {
    if (benchmarkTotal <= 0) return 0;
    const P = R.preMedicare;
    // Below 100% of the poverty level there is no marketplace help; a couple with savings would simply
    // take enough from a 401(k)/IRA to reach that line (it is tax-free anyway), so treat that as the floor.
    const income = Math.max(magi, P.fplCouple2026);
    const ratio = income / P.fplCouple2026;
    if (ratio > P.subsidyCliff) return 0;
    let pct = P.applicablePct[P.applicablePct.length - 1][1];
    for (const [upTo, share] of P.applicablePct) { if (ratio <= upTo) { pct = share; break; } }
    const cap = income * pct;
    return Math.max(0, benchmarkTotal - cap);
  }

  // The age Social Security really starts: the chosen age, unless that is already past or they are still working
  function claimAgeUsed(plan, scenario, i) {
    const p = (plan.people || [])[i] || {};
    const birth = parseDate(p.birthdate);
    const fra = fullRetirementAge(birth ? birth.getFullYear() : 1962);
    const ageNow = ageOn(p.birthdate, new Date()), ageAtStop = ageOn(p.birthdate, scenarioDate(scenario));
    let c = clamp(num(scenario['claimAge' + i], num(p.ssClaimAge, 67)), 62, 70);
    if (ageAtStop >= 70) return 70; // already 70: nothing to gain by waiting
    if (ageNow > c) c = Math.min(70, ageNow); // cannot start in the past
    const stopAge = ageAtStop + num(p.keepWorkingYears, 0);
    if (c < fra && stopAge > c) c = Math.min(fra, stopAge); // can't really collect early while still working full time
    return c;
  }
  // Monthly check in today's dollars for a starting age, including the spousal top-up once the other spouse has started
  function monthlyBenefit(plan, i, claim, otherStarted = true) {
    const people = plan.people || [], p = people[i] || {}, other = people[1 - i];
    const birth = parseDate(p.birthdate), year = birth ? birth.getFullYear() : 1962;
    const own = num(p.ssMonthlyFRA, 0) * ssFactor(year, claim);
    const spousal = other && otherStarted ? 0.5 * num(other.ssMonthlyFRA, 0) * spousalFactor(year, claim) : 0;
    return Math.max(own, spousal);
  }

  // Entries that are almost certainly in the wrong box or the wrong unit. Left alone they badly distort the answer.
  function unlikelyEntries(plan) {
    const found = [];
    (plan.people || []).forEach((p, i) => {
      const added = num(p.contributionAnnual);
      if (added > R.limits.contributionPerYear || (added > 0 && added > num(p.salary))) found.push({ person: i, field: 'contribution', value: added });
      const monthly = Math.max(num(p.ssMonthlyFRA), num(p.ssCollectingMonthly));
      if (monthly > R.limits.ssPerMonth) found.push({ person: i, field: 'socialSecurity', value: monthly });
    });
    return found;
  }

  // ---------- The simulation ----------
  // opts.lifestyleAnnual: if given, replaces essentials+travel+dog with a level amount (today's dollars)
  function simulate(plan, scenario, opts = {}) {
    const people = plan.people || [];
    const p0 = people[0] || {}, p1 = people[1] || {};
    const care = careLevel(plan);
    const r = care.returnPct / 100, infl = care.inflationPct / 100;
    const healthInfl = infl + R.medicare.healthInflationExtra;
    const T0 = scenarioDate(scenario);
    const today = new Date();
    const yearsUntil = Math.max(0, yearsBetween(today, T0));
    const stateCode = scenario.state || 'NJ';
    const S = R.states[stateCode] || R.states.NJ;
    const sell = scenario.sellHouse !== false;
    const H = plan.house || {}, Sp = plan.spending || {};

    // assets today -> at retirement date (growth + contributions while working)
    const b = bucketize(plan);
    const g = Math.pow(1 + r, yearsUntil);
    const contrib = (p) => num(p.contributionAnnual, 0);
    const fv = (annual) => r > 0 ? annual * (Math.pow(1 + r, yearsUntil) - 1) / r : annual * yearsUntil;
    let taxable = b.taxable * g, cash = b.cash * g, roth = b.roth * g;
    let deferred = [b.deferred[0] * g + fv(contrib(p0)), b.deferred[1] * g + fv(contrib(p1))];
    const house = sell ? homeSale(plan, scenario) : null;
    if (house) cash += house.cashAdded;
    const startTotal = taxable + cash + roth + deferred[0] + deferred[1];

    const ages0 = people.map(p => ageOn(p.birthdate, T0));
    const birthYears = people.map(p => { const d = parseDate(p.birthdate); return d ? d.getFullYear() : 1962; });
    const planToAge = care.planToAge;
    const youngestAge = Math.min(...ages0.filter(Number.isFinite), 65);
    const years = Math.max(1, Math.ceil(planToAge - youngestAge));

    const essentials = num(Sp.essentialsMonthly, 0) * 12;
    const travel = num(Sp.travelAnnual, 0);
    const dog = num(Sp.dogAnnual, 0);
    const otherAnnual = num(Sp.otherAnnual, 0);
    // cars: replacement cost spread evenly over the years between purchases
    const carAnnual = num(Sp.carCount, R.defaults.carCount) * num(Sp.carPrice, 0) / Math.max(1, num(Sp.carEveryYears, R.defaults.carEveryYears));
    const lifestyleToday = essentials + travel + dog + otherAnnual;

    // housing costs (today's dollars, annual)
    let housingAnnual;
    if (sell) {
      const price = house.newHome;
      housingAnnual = price * num(scenario.propertyTaxRate, S.propertyTaxRate)
        + num(scenario.homeInsurance, S.homeInsurance)
        + num(scenario.hoaMonthly, num((plan.newHome || {}).hoaMonthly, R.defaults.hoaMonthly)) * 12
        + price * R.defaults.maintenancePct;
    } else {
      housingAnnual = num(H.currentPropertyTax, 0) + num(H.currentInsurance, R.states.NJ.homeInsurance)
        + num(H.currentHoaMonthly, 0) * 12 + num(H.saleGuess, 0) * R.defaults.maintenancePct
        + num(H.currentMortgageMonthly, 0) * 12;
    }

    const rows = [];
    let ranOutAge = null;
    const T0year = T0.getFullYear() + (T0.getMonth() >= 6 ? 1 : 0); // tax year most of year 1 falls in

    for (let t = 0; t < years; t++) {
      const f = Math.pow(1 + infl, yearsUntil + t);         // price level vs today
      const hf = Math.pow(1 + healthInfl, yearsUntil + t);
      const year = T0year + t;
      const ageStart = ages0.map(a => a + t);
      const ageTax = ageStart.map(a => Math.floor(a + 1 - 1e-9)); // age reached during the year
      const working = people.map(p => t < num(p.keepWorkingYears, 0));

      // --- guaranteed income ---
      let ss = 0, ssEach = [0, 0], pension = 0, pensionEach = [0, 0], wages = 0;
      const claimAges = people.map((p, i) => claimAgeUsed(plan, scenario, i));
      people.forEach((p, i) => {
        const pia = num(p.ssMonthlyFRA, 0);
        const collecting = num(p.ssCollectingMonthly, 0);
        const claim = claimAges[i];
        const share = collecting > 0 ? 1 : clamp(ageStart[i] + 1 - claim, 0, 1);
        if (collecting > 0) {
          const annual = collecting * 12 * f; // already receiving: just add the yearly raises
          ss += annual; ssEach[i] = annual;
        } else if (share > 0 && pia >= 0) {
          const j = 1 - i, other = people[j];
          const otherStarted = !!other && (num(other.ssCollectingMonthly, 0) > 0 || ageStart[j] + 1 - claimAges[j] > 0);
          const monthly = monthlyBenefit(plan, i, claim, otherStarted);
          const annual = monthly * 12 * f * share;
          ss += annual; ssEach[i] = annual;
        }
        const pm = num(p.pensionMonthly, 0);
        if (pm > 0) {
          const start = num(p.pensionStartAge, 65);
          const pshare = clamp(ageStart[i] + 1 - start, 0, 1);
          const colaF = p.pensionCola ? f : Math.pow(1 + infl, yearsUntil); // nominal fixed unless COLA
          const annual = pm * 12 * colaF * pshare;
          pension += annual; pensionEach[i] = annual;
        }
        if (working[i]) {
          wages += num(p.salary, 0) * f;
          deferred[i] += contrib(p) * f;
        }
      });

      // --- spending (nominal) ---
      const olderAge = Math.max(...ageStart.filter(Number.isFinite), 0);
      let taper = 1;
      for (const [upTo, share] of R.defaults.travelTaper) { if (olderAge < upTo) { taper = share; break; } }
      let lifestyle;
      if (opts.lifestyleAnnual != null) lifestyle = opts.lifestyleAnnual * f;
      else lifestyle = (essentials + travel * taper + dog + otherAnnual) * f;
      const housing = housingAnnual * f;
      const car = carAnnual * f;
      const health = people.map((p, i) => healthCostPerson(p, ageStart[i], stateCode, f, hf, working[i]));
      let healthTotal = health.reduce((s, h) => s + h.total, 0);
      const benchmarkTotal = health.reduce((s, h) => s + (h.eligibleForSubsidy ? h.benchmark : 0), 0);

      // --- RMDs ---
      const rmd = [0, 1].map(i => {
        if (!people[i]) return 0;
        const startAge = R.rmd.startAge(birthYears[i]);
        if (ageTax[i] < startAge) return 0;
        const div = R.rmd.table[Math.min(ageTax[i], 105)] || 6;
        return deferred[i] / div;
      });

      // --- solve withdrawals + taxes together ---
      let fedTax = 0, stTax = 0, subsidy = 0;
      let w = { cash: 0, taxable: 0, deferred: [0, 0], roth: 0 }, shortfall = 0, surplus = 0;
      for (let iter = 0; iter < 8; iter++) {
        const spendNeed = lifestyle + housing + car + (healthTotal - subsidy) + fedTax + stTax;
        let need = spendNeed - ss - pension - wages;
        w = { cash: 0, taxable: 0, deferred: [0, 0], roth: 0 }; shortfall = 0; surplus = 0;
        // RMDs come out whether needed or not
        w.deferred[0] = Math.min(rmd[0], deferred[0]);
        w.deferred[1] = Math.min(rmd[1], deferred[1]);
        let covered = w.deferred[0] + w.deferred[1];
        let remaining = need - covered;
        if (remaining < 0) { surplus = -remaining; remaining = 0; }
        const take = (bucket, avail) => { const x = Math.min(remaining, Math.max(0, avail)); remaining -= x; return x; };
        w.cash = take('cash', cash);
        w.taxable = take('taxable', taxable);
        const d0 = take('d0', deferred[0] - w.deferred[0]); w.deferred[0] += d0;
        const d1 = take('d1', deferred[1] - w.deferred[1]); w.deferred[1] += d1;
        w.roth = take('roth', roth);
        shortfall = remaining;

        const ordinary = w.deferred[0] + w.deferred[1] + pension + wages;
        const gains = w.taxable * num(plan.assumptions && plan.assumptions.taxableGainShare, R.defaults.taxableGainShare);
        const fed = federalTax({ ordinary, ltcg: gains, ss, ages: ageTax, year });
        fedTax = fed.tax;
        const propertyTax = sell ? house.newHome * num(scenario.propertyTaxRate, S.propertyTaxRate) * f : num(H.currentPropertyTax, 0) * f;
        stTax = stateTax(stateCode, { ordinary, ltcg: gains, retirementIncome: w.deferred[0] + w.deferred[1] + pension, retirementEach: [w.deferred[0] + pensionEach[0], w.deferred[1] + pensionEach[1]], ss, ages: ageTax, propertyTax, federalAGI: fed.agi });
        const magi = fed.agi + (ss - fed.taxableSS); // marketplace MAGI counts all Social Security
        subsidy = plan.assumptions && plan.assumptions.acaSubsidy === false ? 0 : acaSubsidy(magi, benchmarkTotal);
      }

      // apply withdrawals, bank any surplus, then grow
      cash -= w.cash; taxable -= w.taxable; deferred[0] -= w.deferred[0]; deferred[1] -= w.deferred[1]; roth -= w.roth;
      if (surplus > 0) taxable += surplus;
      const balanceAfter = cash + taxable + deferred[0] + deferred[1] + roth;
      if (shortfall > 1 && ranOutAge == null) ranOutAge = Math.floor(ageStart[0]);
      const fromSavings = w.cash + w.taxable + w.deferred[0] + w.deferred[1] + w.roth;
      rows.push({
        t, year, ageStart, f,
        ss, ssEach, pension, pensionEach, wages, fromSavings, rmd: rmd[0] + rmd[1],
        lifestyle, housing, car, health: healthTotal, subsidy, fedTax, stTax,
        withdrawals: w, shortfall, surplus,
        balanceStart: balanceAfter + fromSavings - surplus,
        balanceEnd: balanceAfter * (1 + r),
        buckets: { cash, taxable, deferred: [...deferred], roth }
      });
      cash *= 1 + r; taxable *= 1 + r; deferred[0] *= 1 + r; deferred[1] *= 1 + r; roth *= 1 + r;
    }
    const last = rows[rows.length - 1];
    return {
      rows, ranOutAge, lastsToAge: ranOutAge == null ? planToAge : ranOutAge,
      endBalance: last ? last.balanceEnd : 0,
      endBalanceToday: last ? last.balanceEnd / last.f : 0,
      startTotal, startBuckets: { taxable, cash, roth, deferred }, house, yearsUntil, T0, ages0, planToAge, care, lifestyleToday, housingAnnual, stateCode
    };
  }

  // Find the level yearly "living + travel" amount (today's dollars) that keeps the money going to the plan age
  function solveSpendable(plan, scenario) {
    const care = careLevel(plan);
    const probe = (L) => {
      const s = simulate(plan, scenario, { lifestyleAnnual: L });
      const cushion = care.cushionPct * s.startTotal * Math.pow(1 + care.inflationPct / 100, s.rows.length);
      return { ok: s.ranOutAge == null && s.endBalance >= cushion, sim: s };
    };
    let lo = 0, hi = 400000;
    if (!probe(0).ok) return { annual: 0, sim: probe(0).sim };
    for (let i = 0; i < 26; i++) {
      const mid = (lo + hi) / 2;
      if (probe(mid).ok) lo = mid; else hi = mid;
    }
    const sim = probe(lo).sim;
    return { annual: lo, sim };
  }

  // Everything the Home screen needs
  function headline(plan, scenario) {
    const spend = solveSpendable(plan, scenario);
    const actual = simulate(plan, scenario);
    const needAnnual = actual.lifestyleToday;
    const spendMonthly = spend.annual / 12;
    const needMonthly = needAnnual / 12;
    let status = 'neutral', statusText = 'Add your spending to compare';
    if (needAnnual > 0) {
      const ratio = spend.annual / needAnnual;
      if (ratio >= 1.1) { status = 'good'; statusText = 'Looks good'; }
      else if (ratio >= 0.95) { status = 'warn'; statusText = 'Close, be careful'; }
      else { status = 'bad'; statusText = 'Not enough yet'; }
    }
    const y1 = spend.sim.rows[0] || {};
    return {
      spendMonthly, spendAnnual: spend.annual, needMonthly, needAnnual, status, statusText,
      spendSim: spend.sim, actualSim: actual, house: actual.house, year1: y1,
      T0: actual.T0, ages0: actual.ages0, yearsUntil: actual.yearsUntil, startTotal: actual.startTotal, planToAge: actual.planToAge
    };
  }

  // quick comparison table: spendable per month for several retirement dates
  // Offsets count from this month, not from the date currently picked, so 0 really means now
  function compareRetireDates(plan, scenario, offsetsMonths) {
    const today = new Date(), base = new Date(today.getFullYear(), today.getMonth(), 1);
    return offsetsMonths.map(m => {
      const d = addMonths(base, m);
      const sc = Object.assign({}, scenario, { retireDate: d.toISOString().slice(0, 7) });
      const s = solveSpendable(plan, sc);
      return { months: m, date: d, monthly: s.annual / 12 };
    });
  }
  function compareValues(plan, scenario, key, values) {
    return values.map(v => {
      const sc = Object.assign({}, scenario, { [key]: v });
      const s = solveSpendable(plan, sc);
      return { value: v, monthly: s.annual / 12 };
    });
  }

  return { num, clamp, parseDate, ageOn, yearsBetween, addMonths, monthLabel, fullRetirementAge, ssFactor, spousalFactor, estimateSSFromSalary,
    federalTax, stateTax, progressiveTax, marginalRate, realtyTransferFee, mansionTax, homeSale, accountValue, bucketize, TAX_BUCKET,
    scenarioDate, careLevel, simulate, solveSpendable, headline, compareRetireDates, compareValues, healthCostPerson, acaSubsidy, claimAgeUsed, monthlyBenefit, unlikelyEntries };
})();
if (typeof module !== 'undefined') module.exports = Calc;
