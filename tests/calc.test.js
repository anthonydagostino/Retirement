// Run with: node tests/calc.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const ctx = {}; vm.createContext(ctx);
for (const f of ['constants.js', 'calc.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx);
const Calc = vm.runInContext('Calc', ctx);
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

// Social Security claiming factors (SSA formula)
near(Calc.ssFactor(1964, 62), 0.70, 1e-9, 'FRA 67, claim 62');
near(Calc.ssFactor(1964, 70), 1.24, 1e-9, 'FRA 67, claim 70');
near(Calc.ssFactor(1959, 62), 0.70833, 1e-4, 'FRA 66y10m, claim 62');
near(Calc.ssFactor(1959, 70), 1.25333, 1e-4, 'FRA 66y10m, claim 70');
near(Calc.spousalFactor(1964, 62), 0.65, 1e-9, 'spousal at 62 with FRA 67: 65% of the half benefit = 32.5% of PIA');

// NJ Realty Transfer Fee (standard and senior) and the 1% fee
assert.strictEqual(Calc.realtyTransferFee(1200000, false), 11995, 'standard RTF on $1.2M');
assert.strictEqual(Calc.realtyTransferFee(1200000, true), 3875, 'senior RTF on $1.2M');
assert.strictEqual(Calc.realtyTransferFee(1000000, true), 2875, 'senior RTF on $1.0M');
assert.strictEqual(Calc.mansionTax(1000000), 0, 'no 1% fee at exactly $1,000,000');
assert.strictEqual(Calc.mansionTax(1000001), 10000.01, '1% of the whole price just over $1M');
assert.strictEqual(Calc.mansionTax(1400000), 14000, '1% on $1.4M');

// Federal tax: 65+ couple, $60k ordinary, $10k gains, $50k Social Security
const fed = Calc.federalTax({ ordinary: 60000, ltcg: 10000, ss: 50000, ages: [66, 68], year: 2026 });
assert.strictEqual(fed.taxableSS, 42500, '85% of SS taxable at this income');
assert.strictEqual(fed.deduction, 32200 + 2 * 1650 + 12000, 'standard + 65 add-ons + senior bonus');
near(fed.tax, 6104, 1, 'federal tax');
// gains stay in the 0% bracket here
const fedNoGain = Calc.federalTax({ ordinary: 60000, ltcg: 0, ss: 50000, ages: [66, 68], year: 2026 });
assert.ok(fed.tax - fedNoGain.tax < 1000, 'the $10k of gains cost only the extra taxable SS, not 15%');
// senior bonus gone after 2028
const fed2029 = Calc.federalTax({ ordinary: 60000, ltcg: 0, ss: 50000, ages: [66, 68], year: 2029 });
assert.strictEqual(fed2029.deduction, 32200 + 2 * 1650, 'no senior bonus after 2028');

// State tax
assert.strictEqual(Calc.stateTax('FL', { ordinary: 100000, ages: [65, 65] }), 0, 'Florida has no income tax');
const scTax = (o) => Calc.stateTax('SC', { ages: [65, 65], federalAGI: num0(o.ordinary) + num0(o.ltcg), ...o });
function num0(x) { return x || 0; }
near(scTax({ ordinary: 70000, retirementIncome: 70000 }), 10000 * 0.0199, 1, 'SC couple 65+: $15k each plus the full $30k deduction');
near(scTax({ ordinary: 135000, retirementIncome: 135000 }), 30000 * 0.0199 + (135000 - 30000 - 15000 - 30000) * 0.0521, 1, 'SC: half the $30k deduction is left at $135k');
near(scTax({ ordinary: 200000, retirementIncome: 200000 }), 30000 * 0.0199 + 140000 * 0.0521, 1, 'SC: no income-adjusted deduction above $190k');
near(scTax({ ordinary: 50000, retirementIncome: 50000, retirementEach: [50000, 0], ages: [61, 70] }), 2000 * 0.0199, 1, 'SC: $3k at 61, $15k at 70');
near(scTax({ ltcg: 100000, ages: [60, 60] }), (56000 - 30000 * (1 - 20 / 110)) * 0.0521 - 966, 1, 'SC: 44% of gains untaxed');
const nj = Calc.stateTax('NJ', { ordinary: 90000, retirementIncome: 90000, ages: [65, 65] });
assert.strictEqual(nj, 0, 'NJ: $90k of retirement income under $100k is fully excluded');
const nj2 = Calc.stateTax('NJ', { ordinary: 160000, retirementIncome: 160000, ages: [65, 65] });
assert.ok(nj2 > 5000, 'NJ: no exclusion above $150k');

// Marketplace help: cliff at 400% of poverty level
assert.strictEqual(Calc.acaSubsidy(90000, 30000), 0, 'no help above the cliff');
assert.ok(Calc.acaSubsidy(60000, 30000) > 20000, 'substantial help under the cliff');

// Whole-plan sanity
const plan = { people: [{ name: 'Mom', birthdate: '1964-04-10', salary: 85000, ssMonthlyFRA: 2400, contributionAnnual: 8000 }, { name: 'Dad', birthdate: '1962-09-02', salary: 120000, ssMonthlyFRA: 3300, contributionAnnual: 12000 }],
  accounts: [{ type: '401k', owner: 1, balance: 650000 }, { type: '401k', owner: 0, balance: 300000 }, { type: 'savings', owner: 2, balance: 60000 }, { type: 'brokerage', owner: 2, holdings: [{ symbol: 'VTI', shares: 300, price: 300 }] }],
  house: { saleGuess: 1200000, mortgageBalance: 120000, purchasePrice: 350000, improvements: 80000, commissionPct: 5 },
  spending: { essentialsMonthly: 5500, travelAnnual: 15000, dogAnnual: 2500 }, assumptions: { care: 'balanced' } };
const sc = { retireDate: '2027-06', salePrice: 1200000, state: 'SC', newHomePrice: 550000, claimAge0: 67, claimAge1: 70 };
const h = Calc.headline(plan, sc);
assert.ok(h.spendMonthly > 5000 && h.spendMonthly < 12000, 'spendable in a plausible range: ' + h.spendMonthly);
assert.strictEqual(h.actualSim.ranOutAge, null, 'money lasts with these inputs');
const later = Calc.solveSpendable(plan, Object.assign({}, sc, { retireDate: '2030-06' })).annual;
assert.ok(later > h.spendAnnual, 'retiring later allows more spending');
const fl = Calc.solveSpendable(plan, Object.assign({}, sc, { state: 'FL' })).annual;
const njS = Calc.solveSpendable(plan, Object.assign({}, sc, { state: 'NJ' })).annual;
assert.ok(fl > 0 && njS > 0, 'all states compute');
const poor = Calc.headline({ ...plan, accounts: [], spending: { essentialsMonthly: 9000, travelAnnual: 20000, dogAnnual: 2500 } }, { ...sc, sellHouse: false });
assert.ok(poor.status === 'bad' && poor.actualSim.ranOutAge != null, 'runs out when spending far exceeds means');
console.log('All calc tests passed');

// Age gap: one spouse already 70 (born 1956), the other 61 (born 1965)
const plan2 = { ...plan, people: [{ name: 'Mom', birthdate: '1965-06-15', salary: 85000, ssMonthlyFRA: 2400 }, { name: 'Dad', birthdate: '1956-06-15', salary: 120000, ssMonthlyFRA: 3000 }] };
const r2 = Calc.simulate(plan2, { ...sc, retireDate: '2026-12', claimAge1: 65 });
near(r2.rows[0].ssEach[1], 3000 * Calc.ssFactor(1956, 70) * 12 * r2.rows[0].f, 1, 'a 70-year-old collects at the age-70 rate whatever chip is chosen');
assert.strictEqual(r2.rows[0].ssEach[0], 0, 'the 61-year-old has not started yet');
const r3 = Calc.simulate({ ...plan2, people: [plan2.people[0], { ...plan2.people[1], ssCollectingMonthly: 3900 }] }, { ...sc, retireDate: '2026-12' });
near(r3.rows[0].ssEach[1], 3900 * 12 * r3.rows[0].f, 1, 'already-collecting amount is used as is');
console.log('Age-specific tests passed');

// Cars: replacement cost is spread over the years and lowers what is left to spend
const carPlan = { ...plan, spending: { ...plan.spending, carCount: 1, carPrice: 35000, carEveryYears: 10 } };
const carRow = Calc.simulate(carPlan, sc).rows[5];
near(carRow.car, 3500 * carRow.f, 1, 'car set-aside rises with inflation');
near(h.spendAnnual - Calc.solveSpendable(carPlan, sc).annual, 3500, 5, 'car lowers spendable by its yearly cost');
assert.strictEqual(Calc.simulate({ ...plan, spending: { ...plan.spending, carPrice: 0 } }, sc).rows[0].car, 0, 'no car cost when set to 0');
const twoCars = { ...carPlan, spending: { ...carPlan.spending, carCount: 2 } };
near(Calc.simulate(twoCars, sc).rows[5].car, 2 * carRow.car, 1, 'two cars cost twice as much');
console.log('Car tests passed');

// Choosing when Social Security starts: any month from 62 to 70
const yr = new Date().getFullYear();
const ssPlan = { ...plan, people: [{ name: 'A', birthdate: `${yr - 61}-01-10`, ssMonthlyFRA: 2000 }, { name: 'B', birthdate: `${yr - 63}-01-10`, ssMonthlyFRA: 1000 }] };
const nowYM = new Date().toISOString().slice(0, 7), ssSc = { ...sc, retireDate: nowYM, claimAge0: 64.5, claimAge1: 62 };
assert.strictEqual(Calc.claimAgeUsed(ssPlan, ssSc, 0), 64.5, 'part-year ages are kept');
assert.ok(Calc.claimAgeUsed(ssPlan, ssSc, 1) >= 63, 'cannot start at an age already past');
near(Calc.monthlyBenefit(ssPlan, 0, 64.5), 2000 * (1 - 30 * 5 / 900), 0.01, '30 months early');
near(Calc.monthlyBenefit(ssPlan, 0, 70), 2480, 0.01, '124% at 70');
near(Calc.monthlyBenefit({ ...ssPlan, people: [ssPlan.people[1], ssPlan.people[0]] }, 0, 67), 1000, 0.01, 'spousal top-up never lowers the check');
const working = { ...ssSc, retireDate: `${yr + 5}-01`, claimAge0: 62 };
near(Calc.claimAgeUsed(ssPlan, working, 0), 66, 0.1, 'waits until work stops');
const first = Calc.simulate(ssPlan, ssSc).rows.find(r => r.ssEach[0] > 0);
assert.ok(first.ageStart[0] + 1 > 64.5 && first.ageStart[0] < 64.5, 'checks begin in the year of the chosen age');
console.log('Social Security start tests passed');

// Entries in the wrong box, and "now" in the comparison table
const badPlan = (o) => ({ ...ssPlan, people: [{ ...ssPlan.people[0], salary: 80000, ...o }, ssPlan.people[1]] });
assert.strictEqual(Calc.unlikelyEntries(badPlan({ contributionAnnual: 20000 })).length, 0, 'normal contributions pass');
assert.strictEqual(Calc.unlikelyEntries(badPlan({ contributionAnnual: 700000 }))[0].field, 'contribution', 'a total balance is caught');
assert.strictEqual(Calc.unlikelyEntries(badPlan({ contributionAnnual: 90000 }))[0].field, 'contribution', 'more than the pay is caught');
assert.strictEqual(Calc.unlikelyEntries(badPlan({ ssMonthlyFRA: 24000 }))[0].field, 'socialSecurity', 'yearly Social Security is caught');
const nowRow = Calc.compareRetireDates(ssPlan, { ...ssSc, retireDate: `${yr + 5}-01` }, [0])[0];
near(nowRow.monthly, Calc.solveSpendable(ssPlan, ssSc).annual / 12, 1, '"Now" means today whatever date is picked');
console.log('Entry check tests passed');
