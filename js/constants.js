/* Rules, rates and reference numbers used by the calculator.
   Everything here is a published 2026 figure or a clearly labeled assumption.
   Update this file once a year. Sources are listed in js/advice.js and README.md. */
const RULES = {
  taxYear: 2026,

  federal: {
    // 2026 Married Filing Jointly ordinary income brackets (IRS Rev. Proc. 2025-32)
    brackets: [
      [24800, 0.10], [100800, 0.12], [211400, 0.22], [403550, 0.24],
      [512450, 0.32], [768700, 0.35], [Infinity, 0.37]
    ],
    standardDeductionMFJ: 32200,
    extraDeduction65: 1650,         // per spouse 65+ (married)
    seniorBonusDeduction: 6000,     // per person 65+, tax years 2025-2028 (One Big Beautiful Bill Act)
    seniorBonusPhaseoutStartMFJ: 150000,
    seniorBonusPhaseoutRate: 0.06,
    seniorBonusLastYear: 2028,
    // 2026 long-term capital gains / qualified dividends, MFJ
    ltcg: [[98900, 0.00], [613700, 0.15], [Infinity, 0.20]],
    niitThresholdMFJ: 250000, niitRate: 0.038,
    // Social Security taxation (provisional income thresholds, MFJ, not indexed)
    ssBase1: 32000, ssBase2: 44000,
    homeSaleExclusionMFJ: 500000
  },

  states: {
    NJ: {
      name: 'New Jersey',
      incomeTax: true,
      brackets: [[20000, 0.014], [50000, 0.0175], [70000, 0.0245], [80000, 0.035],
                 [150000, 0.05525], [500000, 0.0637], [1000000, 0.0897], [Infinity, 0.1075]],
      taxesSocialSecurity: false,
      // NJ Retirement Income Exclusion (age 62+), by total income. [upper income limit, max exclusion or share]
      pensionExclusion: { full: 100000, maxFull: 100000, half: 125000, quarter: 150000 },
      personalExemption: 1000, // per person, plus $1,000 extra each at 65+
      propertyTaxRate: 0.0200,  // effective; NJ average ~2.2%, shore towns 1.5%-1.9%
      homeInsurance: 1500,
      salesTax: 0.06625,
      buyerClosingPct: 0.015,
      medigapG65: 200, // monthly, NJ Plan G at 65 ranges about $150-$260 (2026 state chart)
      acaPremium60: 1200, // monthly per person, unsubsidized benchmark silver, age 60-64 (KFF 2026, age-adjusted)
      label: 'Stay in New Jersey'
    },
    SC: {
      name: 'South Carolina',
      incomeTax: true,
      // 2026 rules (H.4216 / Act 110, signed March 30, 2026)
      brackets: [[30000, 0.0199], [Infinity, 0.0521]],
      // SC Income Adjusted Deduction for couples: shrinks to zero as federal AGI goes from start to start + range
      incomeAdjustedDeduction: { mfj: 30000, start: 80000, range: 110000 },
      retirementDeduction: { under65: 3000, from65: 10000 }, // per person, against that person's own retirement income
      age65Deduction: 15000,     // per person 65+, any income, reduced by the retirement deduction taken
      capitalGainDeduction: 0.44, // share of long-term gains that is not taxed
      taxesSocialSecurity: false,
      propertyTaxRate: 0.0060,   // assumption for a new purchase; statewide owner-occupied average is about 0.5%
      homeInsurance: 3300,       // 2026 statewide averages run $3,100-$3,500; the coast costs more, plus flood
      salesTax: 0.075,
      buyerClosingPct: 0.015,
      medigapG65: 170,           // 2026 averages range from $132 to $229
      acaPremium60: 1250,        // about $1,200 at age 60 in 2026, rising with age
      label: 'Move to South Carolina'
    },
    FL: {
      name: 'Florida',
      incomeTax: false,
      taxesSocialSecurity: false,
      propertyTaxRate: 0.0080,   // effective for a new purchase (homestead exemption helps a little; Save Our Homes cap helps later)
      homeInsurance: 6500,       // FL averages $6,000-$8,500; coastal or older-roof homes can be $10,000+; plus flood ~$900+
      salesTax: 0.06,
      buyerClosingPct: 0.015,
      medigapG65: 250,
      acaPremium60: 1500,
      label: 'Move to Florida'
    }
  },

  // NJ seller-side costs
  njSale: {
    // Realty Transfer Fee, standard schedule for sales over $350,000 (per $500 of price)
    rtfStandard: [[150000, 2.90], [200000, 4.25], [550000, 4.80], [850000, 5.30], [1000000, 5.80], [Infinity, 6.05]],
    // Senior citizen (62+) partial exemption schedule for sales over $350,000
    rtfSenior: [[150000, 0.50], [550000, 1.25], [850000, 1.75], [1000000, 2.25], [Infinity, 2.50]],
    mansionTaxThreshold: 1000000, // applies only when the price is OVER $1,000,000; seller pays since July 10, 2025
    mansionTaxTiers: [[2000000, 0.01], [2500000, 0.02], [3000000, 0.025], [3500000, 0.03], [Infinity, 0.035]],
    attorneyAndMisc: 3500,
    exitTaxPrepayPct: 0.02 // estimated-tax prepayment when moving out of state (refundable)
  },

  socialSecurity: {
    // reduction: 5/9 of 1% per month for first 36 months early, 5/12 of 1% beyond; +2/3 of 1% per month delayed to 70
    cola2026: 0.028,
    maxBenefitFRA2026: 4152,
    earningsTestLimit2026: 24480,
    // 2026 bend points for a rough benefit estimate from salary
    bend1: 1286, bend2: 7749, avgIndexedWageFactor: 1.0
  },

  medicare: {
    partB2026: 202.90,
    partDAvg: 38,
    oopExtraPerYear: 2500,   // dental, vision, copays, hearing — rough per person per year
    healthInflationExtra: 0.015 // health costs grow faster than general inflation
  },
  preMedicare: {
    oopExtraPerYear: 3000,
    // ACA premium tax credit (post-2025 rules): benchmark premium capped at these shares of income, by % of poverty level
    fplCouple2026: 21150,
    applicablePct: [[1.33, 0.0210], [1.5, 0.0315], [2.0, 0.0420], [2.5, 0.0660], [3.0, 0.0840], [4.0, 0.0996]],
    subsidyCliff: 4.0
  },

  rmd: {
    startAge: (birthYear) => (birthYear >= 1960 ? 75 : 73),
    // IRS Uniform Lifetime Table
    table: { 72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2,
             81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9,
             90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3,
             99: 6.8, 100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2, 104: 4.9, 105: 4.6 }
  },

  // Above these, an entry is treated as a likely mistake (total balance typed as a yearly amount, yearly typed as monthly)
  limits: { contributionPerYear: 100000, ssPerMonth: 6000 },

  // Planning assumptions ("How careful" setting picks one)
  careLevels: {
    careful:  { label: 'Very careful', returnPct: 4.5, inflationPct: 3.0, planToAge: 97, cushionPct: 0.15 },
    balanced: { label: 'Balanced',     returnPct: 5.5, inflationPct: 2.7, planToAge: 95, cushionPct: 0.10 },
    hopeful:  { label: 'Hopeful',      returnPct: 6.5, inflationPct: 2.5, planToAge: 92, cushionPct: 0.05 }
  },

  defaults: {
    commissionPct: 5.0,
    movingCost: 9000, // full-service 3-4 bedroom: NJ to SC about $4,000-$7,700, NJ to FL about $9,000
    maintenancePct: 0.01, // of home value per year
    hoaMonthly: 0,
    travelTaper: [[75, 1.0], [85, 0.6], [200, 0.3]], // share of travel budget by age ("go-go, slow-go, no-go")
    carCount: 2,          // how many cars they keep (1 or 2)
    carEveryYears: 10,    // how often each car is replaced
    taxableGainShare: 0.5, // share of a brokerage withdrawal that is taxable gain
    contributionGrowth: 0.0
  }
};
