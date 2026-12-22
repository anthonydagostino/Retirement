/* Plain-English tips. Numbers are 2026 figures from the sources listed at the end of each topic. */
const ADVICE = [
{
  id: 'start', icon: '🌟', title: 'Start here: the 5 things that matter most',
  body: `
<p>Retirement planning sounds complicated, but for most couples it comes down to five questions. This app answers all five for you, and you can change your mind as often as you like.</p>
<ol>
<li><b>How much do we spend each month?</b> Groceries, utilities, cars, phones, gifts, fun. Look at a few months of bank and credit card statements and add it up. This is the single most important number.</li>
<li><b>How much "guaranteed" money will come in?</b> Social Security for each of you, and any pension. This money arrives every month for life, no matter what the stock market does.</li>
<li><b>How much is in savings and investments?</b> 401(k)s, IRAs, brokerage accounts, savings. Plus the cash left over after selling the house and buying a smaller one.</li>
<li><b>What will health insurance cost?</b> Before 65 it is expensive (often $1,200 to $1,500 a month <i>per person</i>). At 65, Medicare takes over and it drops to roughly $400 to $500 a month per person.</li>
<li><b>How long does the money need to last?</b> Plan for one of you living to 95. It sounds long, but a 65-year-old couple has about a 50% chance that one of them reaches 90.</li>
</ol>
<div class="callout"><b>The simple test</b> Guaranteed income + a safe amount from savings each year, minus taxes, health insurance and house costs, should cover what you spend. The big number on the Home screen is exactly that test.</div>
<p>You do not need to be good with money or technology to do this well. You just need honest numbers and a little patience.</p>`
},
{
  id: 'house', icon: '🏠', title: 'Selling the Toms River house, step by step',
  body: `
<p>The house is the biggest piece of this plan, so here is exactly what happens to the money.</p>
<p><b>What comes out of the sale price (New Jersey, 2026):</b></p>
<ul>
<li><b>Real estate commission:</b> about 5% in NJ (the 2026 average is 5.2%). On $1,200,000 that is $60,000. It is negotiable, especially the part that goes to the buyer's agent.</li>
<li><b>NJ Realty Transfer Fee:</b> a state fee the seller pays. Because at least one of you is 62 or older, you qualify for the <b>senior discount</b>, which cuts it from about $12,000 to about $3,900 on a $1,200,000 sale. Your attorney files a one-page form (RTF-1) at closing. Make sure they do.</li>
<li><b>NJ "mansion" fee (now called the Graduated Percent Fee):</b> since July 2025 the <b>seller</b> pays this. It is <b>1% of the whole price</b> when the price is over $1,000,000. Sell for $1,000,000 exactly: $0. Sell for $1,000,001: $10,000. Sell for $1,200,000: $12,000.</li>
<li><b>Attorney and odds and ends:</b> about $2,000 for the lawyer plus $1,000 to $2,000 for the township certificates, deed and recording.</li>
<li><b>Paying off the mortgage</b>, if there is one left.</li>
</ul>
<div class="callout"><b>Rule of thumb</b> Expect to keep about <b>93% to 94%</b> of the sale price before paying off any mortgage. On $1,200,000 that is roughly $1,120,000.</div>
<p><b>Taxes on the sale.</b> Because it has been your main home for at least 2 of the last 5 years, the first <b>$500,000 of profit is tax-free</b> for a married couple. "Profit" means sale price, minus selling costs, minus what you paid plus major improvements (new roof, kitchen, additions). Dig out old records of improvements; every dollar you can document lowers any tax. Profit above $500,000 is taxed at 15% federally plus NJ income tax.</p>
<p><b>The "exit tax" is not really a tax.</b> If you still live in the house when you sell it, you are NJ residents at closing and nothing extra is withheld. The exit tax only applies to people who already moved out of state before selling, and even then it is just a prepayment that gets refunded at tax time.</p>
<p><b>What is the house actually worth?</b> Toms River prices vary a lot: inland 4-bedrooms mostly sell for $500,000 to $900,000, while waterfront and lagoon homes go for $1,100,000 to $1,500,000 and more. Get two or three agents to give you a written estimate, and look at what sold on your street in the last 6 months. Use the slider on the Home screen to see how much the answer changes between $1,000,000 and $1,400,000.</p>
<p><b>Timing tip:</b> if your agent thinks the house will sell right around $1,000,000, a price of $999,000 can net you more than $1,020,000 once the 1% fee is counted.</p>
<p class="src">Sources: NJ Division of Taxation, Realty Transfer Fee schedule and Graduated Percent Fee notice (P.L. 2025, c.69); IRS Topic 701 and Publication 523; Clever 2026 NJ commission survey; Zillow and Realtytrac Toms River data (fall 2026).</p>`
},
{
  id: 'ss', icon: '🗓️', title: 'Social Security: when should each of you take it?',
  body: `
<p>Social Security is the best retirement income there is: it is guaranteed, it rises with inflation every year, and it lasts as long as you live. The only decision is <b>when to start</b>, and that decision is permanent.</p>
<ul>
<li><b>Earliest:</b> 62. <b>"Full" retirement age:</b> 67 if you were born in 1960 or later (66 and some months for 1955 to 1959). <b>Latest:</b> 70.</li>
<li>Every month you wait, the check gets bigger. Start at 62 and you get <b>70%</b> of your full amount, forever. Wait until 70 and you get <b>124%</b>, forever.</li>
</ul>
<table class="simple"><tr><th>Start at</th><th class="n">% of full benefit</th><th class="n">If full is $3,000/mo</th></tr>
<tr><td>62</td><td class="n">70%</td><td class="n">$2,100</td></tr>
<tr><td>65</td><td class="n">86.7%</td><td class="n">$2,600</td></tr>
<tr><td>67 (full)</td><td class="n">100%</td><td class="n">$3,000</td></tr>
<tr><td>70</td><td class="n">124%</td><td class="n">$3,720</td></tr></table>
<p style="margin-top:10px"><b>The best plan for most couples:</b> the <b>higher earner waits as long as possible, ideally to 70</b>. The lower earner can start earlier for cash flow. Why? When one of you passes away, the survivor keeps the <b>larger</b> of the two checks and loses the smaller one. Waiting on the big check is really insurance for whichever of you lives longer.</p>
<p><b>Spousal benefit:</b> the lower earner is entitled to up to <b>half of the other spouse's full benefit</b> if that is more than their own. The other spouse must have started their benefit first. Waiting past full retirement age does not increase a spousal benefit.</p>
<p><b>Working and collecting before full age:</b> if you take Social Security before your full retirement age and keep working, benefits are reduced by $1 for every $2 you earn over $24,480 (2026). After full retirement age there is no limit. This is why the app assumes you do not start Social Security early while still working.</p>
<p><b>Get your real numbers:</b> each of you should create a free account at <b>ssa.gov/myaccount</b>. Your statement shows your estimated monthly benefit at 62, 67 and 70. Type the "full retirement age" number into this app under About Us. The estimate assumes you keep working until you claim, so if you retire several years early the real number will be a bit lower.</p>
<p>2026 facts: benefits rose 2.8% in January 2026 and will rise 3.6% in January 2027. The average retired worker gets about $2,070 a month; the maximum at full age is $4,152.</p>
<p class="src">Sources: Social Security Administration (ssa.gov) benefit planners, 2026 and 2027 COLA fact sheets.</p>`
},
{
  id: 'health', icon: '🩺', title: 'Health insurance: before 65 and after (Medicare)',
  body: `
<p>This is the cost that surprises people the most, so plan for it on purpose.</p>
<h3>Before 65</h3>
<ul>
<li><b>COBRA:</b> you can keep your work plan for up to 18 months, but you pay the full cost plus 2%. For a couple that is often $1,500 to $2,500 a month.</li>
<li><b>Marketplace plans ("Obamacare"):</b> in NJ you sign up at <b>GetCoveredNJ</b> (nj.gov/getcoverednj); in SC or FL at <b>healthcare.gov</b>. Nobody can be turned down for health reasons. A mid-level ("silver") plan for a 60 to 64-year-old in 2026 costs about <b>$1,150 to $1,600 a month per person</b> before any help.</li>
<li><b>Help paying for it:</b> the extra-generous subsidies from 2021 to 2025 <b>expired at the end of 2025</b> and Congress has not brought them back (as of late 2026). Under the rules now in force, a couple with yearly income under about <b>$84,600</b> (400% of the poverty level) gets help so the silver plan costs at most about 10% of income. One dollar over that line and the help disappears completely. New Jersey adds its own state help up to about $129,000 of income. This app estimates the federal help automatically; you can turn that off under More.</li>
<li><b>A powerful trick:</b> in the years before 65, if you live mostly off cash (like the money from the house sale) instead of 401(k) withdrawals, your taxable income is low and you may qualify for thousands of dollars of insurance help. Talk to a tax preparer about this before you retire.</li>
</ul>
<h3>At 65: Medicare</h3>
<ul>
<li>Sign up during the 7-month window around your 65th birthday (3 months before, the birthday month, 3 months after). Missing it means a <b>permanent penalty</b> on Part B. If one of you is still working with employer coverage at 65, you can delay Part B without penalty.</li>
<li><b>Part A</b> (hospital) is free. <b>Part B</b> (doctors) costs <b>$202.90 a month per person</b> in 2026 ($209.40 in 2027). <b>Part D</b> (prescriptions) averages about $38 a month. A <b>Medigap "Plan G"</b> supplement that covers almost everything else costs about $150 to $260 a month in NJ at 65.</li>
<li><b>Budget about $400 to $500 a month per person</b> at 65 for Part B + Part D + Plan G, plus some out-of-pocket for dental, glasses and hearing, which Medicare does not cover.</li>
<li><b>Medigap vs. Medicare Advantage, in plain terms:</b> Medigap costs more each month but lets you see any doctor in the country with almost no bills. Advantage plans often cost $0 extra but have networks, approvals and copays, and switching back to Medigap later can be refused in most states. If you plan to travel a lot, <b>Medigap is usually the better fit</b>. The best time to buy Medigap is the 6 months after you start Part B, when they cannot turn you down.</li>
<li><b>High-income surcharge (IRMAA):</b> if your joint income two years earlier was over $218,000, Part B and D cost more. A big one-time income year (like selling the house with profit above $500,000, or a large 401(k) withdrawal) can trigger this two years later. If it happens because you retired, file form SSA-44 to have it reconsidered.</li>
</ul>
<p>Fidelity estimates a 65-year-old couple retiring in 2026 will spend about <b>$371,000</b> on health care over the rest of their lives (not counting long-term care). It sounds scary, but it is spread over 25 to 30 years and this app already includes it in the monthly numbers.</p>
<p class="src">Sources: Medicare.gov and CMS 2026/2027 premium notices; KFF 2026 marketplace benchmark premiums; healthcare.gov; GetCoveredNJ; Fidelity Retiree Health Care Cost Estimate 2026.</p>`
},
{
  id: 'accounts', icon: '🏦', title: 'Your 401(k)s and IRAs: how taking money out works',
  body: `
<p>Think of your accounts as three different "tax buckets":</p>
<ul>
<li><b>Tax-later money:</b> traditional 401(k), 403(b), traditional IRA. You never paid tax on it, so every dollar you take out is taxed as income that year.</li>
<li><b>Tax-free money:</b> Roth IRA, Roth 401(k), HSA (for medical bills). Withdrawals are tax-free once you are 59½ and the account is 5 years old.</li>
<li><b>Already-taxed money:</b> regular brokerage accounts, savings, CDs. You only owe tax on the growth or interest, and long-term gains are taxed at a lower rate (often 0% for retirees).</li>
</ul>
<p><b>The age rules:</b></p>
<ul>
<li><b>Before 59½:</b> a 10% penalty on 401(k)/IRA withdrawals, on top of tax. <b>Exception, the "Rule of 55":</b> if you leave your job in the year you turn 55 or later, you can take money from <i>that employer's</i> 401(k) with no penalty. This does not work for IRAs, so do not roll that 401(k) into an IRA until you are 59½ if you might need it.</li>
<li><b>59½ and up:</b> take what you want, when you want. Taxes still apply.</li>
<li><b>Required withdrawals (RMDs):</b> the government makes you start taking money out at <b>73</b> (born 1951 to 1959) or <b>75</b> (born 1960 or later). The first year it is about 4% of the balance, rising slowly each year. The penalty for forgetting is 25%, so set a reminder. Roth accounts have no required withdrawals.</li>
</ul>
<p><b>Leaving your job:</b> you can leave the 401(k) where it is, or roll it to an IRA at Fidelity, Vanguard or Schwab for more choices and lower fees. Always ask for a <b>"direct rollover"</b> so the check never comes to you (otherwise 20% is withheld for taxes). Never "cash out" a 401(k).</p>
<p><b>Which bucket to spend first?</b> The simple rule: cash and brokerage first, then 401(k)/IRA, then Roth last. The smarter rule, worth asking a tax preparer about: each year, take <i>enough</i> from the 401(k)/IRA to use up the low 10% and 12% tax brackets, even if you do not need it, and move it to a Roth ("Roth conversion"). The years between retiring and starting Social Security are the golden window for this.</p>
<p class="src">Sources: IRS Topic 558 (early withdrawals), IRS RMD FAQs and Uniform Lifetime Table, Fidelity and Schwab guides on the Rule of 55 and rollovers.</p>`
},
{
  id: 'spend', icon: '💵', title: 'How much can we safely spend from savings?',
  body: `
<p>The famous <b>"4% rule"</b> says: in year one, take out 4% of your savings, then give yourself a raise for inflation each year, and the money should last 30 years even through bad markets. Morningstar's latest research (December 2025) puts the safe starting number at <b>3.9%</b> for 30 years, or <b>3.5%</b> if the money must last 35 years. On $1,500,000 of savings, 3.9% is $58,500 a year, about $4,900 a month, <i>before</i> tax.</p>
<p><b>How this app does it:</b> instead of a flat percentage, it runs your actual plan year by year to age 95: Social Security starting when you choose, pensions, health costs before and after 65, taxes in the state you pick, required withdrawals at 73/75, inflation, and growth on what is left. Then it finds the biggest monthly amount you could spend that still leaves a cushion at the end. The "How careful" setting under More makes the assumptions safer or more hopeful.</p>
<p><b>Flexibility is your friend.</b> Retirees who are willing to trim spending 10% in a bad market year can safely start higher (around 5%). The simplest version: skip the inflation raise, or cut travel, in any year after the market drops.</p>
<p><b>Spending usually falls as you age.</b> People spend the most in their first 10 years of retirement (the "go-go" years), less from 75 to 85, and much less after 85 (except health care). The app assumes travel spending drops to 60% after 75 and 30% after 85.</p>
<p><b>Rules of thumb people use:</b> most couples need about <b>70% to 80%</b> of their old take-home pay once they retire (no commuting, no saving for retirement, lower taxes). Fidelity suggests having about 10 times your salary saved by 67.</p>
<p class="src">Sources: Bengen (1994); Morningstar "State of Retirement Income" (December 2025); Guyton-Klinger guardrails; Fidelity retirement guidelines.</p>`
},
{
  id: 'taxes', icon: '🧾', title: 'Taxes in retirement (they are usually lower than you think)',
  body: `
<p>Most retired couples pay far less tax than they did while working. Here is why, using 2026 numbers for a married couple.</p>
<ul>
<li><b>Federal:</b> the first <b>$32,200</b> of income is not taxed at all (the standard deduction), plus <b>$1,650 each</b> once you are 65, plus a temporary <b>$6,000 each</b> "senior bonus" deduction for 2025 through 2028 (it shrinks if income is over $150,000). After that, the first $24,800 is taxed at 10% and the next $76,000 at 12%. So a 65+ couple can have about <b>$145,000 of income and never leave the 12% bracket</b>.</li>
<li><b>Social Security is partly tax-free.</b> At most 85% of it counts as income, and for modest incomes much less or none.</li>
<li><b>Long-term investment gains:</b> 0% federal tax as long as total taxable income stays under <b>$98,900</b>. Retirees can often sell investments at a profit and pay nothing.</li>
</ul>
<p><b>By state:</b></p>
<ul>
<li><b>New Jersey:</b> never taxes Social Security. If you are 62+ and your total income is <b>$100,000 or less</b>, up to $100,000 of pension, 401(k) and IRA withdrawals is <b>NJ tax-free</b>. Between $100,000 and $125,000 half is excluded; $125,000 to $150,000 a quarter; above $150,000 nothing (a cliff, so watch it). Up to $15,000 of property tax is deductible. NJ has no estate tax, but there is an inheritance tax for money left to anyone other than a spouse, child or grandchild.</li>
<li><b>South Carolina:</b> does not tax Social Security. For 2026 the rates are <b>1.99%</b> on the first $30,000 of taxable income and <b>5.21%</b> above that. Each of you can subtract up to $15,000 a year once you are 65 ($3,000 of retirement income before that). Couples also get a deduction of up to $30,000, which shrinks once income passes $80,000 and is gone at $190,000. Only 56% of long-term investment gains are taxed.</li>
<li><b>Florida:</b> <b>no state income tax</b> at all. No estate or inheritance tax.</li>
</ul>
<p><b>Two ideas worth a visit to a tax preparer:</b> (1) In the years between retiring and starting Social Security, convert some 401(k) money to a Roth each year up to the top of the 12% bracket. (2) If you sell the house with more than $500,000 of profit, the extra is taxable, and a big income year raises Medicare premiums two years later. Document every improvement you ever made to the house.</p>
<p class="src">Sources: IRS Rev. Proc. 2025-32 (2026 inflation adjustments); IRS "enhanced deduction for seniors"; NJ Division of Taxation (retirement income exclusion); South Carolina H.4216 (Act 110 of 2026) and SC Department of Revenue; Tax Foundation.</p>`
},
{
  id: 'where', icon: '🗺️', title: 'Where to live: New Jersey vs. South Carolina vs. Florida',
  body: `
<p>Each state is a trade. Here is the honest comparison for a retired couple buying a $500,000 to $700,000 home in 2026.</p>
<table class="simple"><tr><th></th><th>New Jersey</th><th>South Carolina</th><th>Florida</th></tr>
<tr><td>Income tax</td><td>1.4% to 10.75%, but Social Security is exempt and up to $100k of retirement income is excluded at lower incomes</td><td>1.99% to 5.21%, Social Security exempt, up to $15k each deducted at 65+</td><td>None</td></tr>
<tr><td>Property tax on $550k home</td><td>about $9,000 to $12,000 a year</td><td>about $2,700 to $3,500 as your main home</td><td>about $4,000 to $4,500</td></tr>
<tr><td>Home insurance</td><td>about $1,300 to $1,900</td><td>about $3,100 to $3,500, more on the coast, plus flood insurance</td><td>about $4,000 to $8,000+, plus flood insurance ($900+)</td></tr>
<tr><td>Cost of living (US = 100)</td><td>119</td><td>92</td><td>101</td></tr>
<tr><td>Car insurance</td><td>high (about $2,800)</td><td>high (about $2,000 to $3,400)</td><td>very high (about $4,000)</td></tr></table>
<p style="margin-top:10px"><b>If you stay in New Jersey</b> (near family, doctors, friends): the property tax hurts, but seniors get real help. <b>Stay NJ</b> (new in 2026) pays back up to 50% of property taxes for homeowners 65+, up to $6,500 a year if income is under $100,000 (less up to $200,000). <b>ANCHOR</b> pays $1,500 for homeowners with income under $150,000. <b>Senior Freeze</b> locks in your property tax at the level of the year you qualify (65+, income under about $172,000). Together these can cut a $10,000 bill nearly in half. A 55+ community in Ocean County typically costs $325,000 to $550,000.</p>
<p><b>If you move to South Carolina:</b> the lowest cost of living of the three, mild winters, beaches or mountains. Two forms to file with the county: the <b>4% legal residence</b> rate (without it, property tax is much higher) and, at 65 after a full calendar year living there, the <b>homestead exemption</b>, which takes at least $50,000 off the taxed value. The state also charges a yearly property tax on cars. Near the coast, get a home and flood insurance quote before you make an offer. Rough 2026 prices: Greenville $305,000, Aiken $320,000, Myrtle Beach $325,000 to $350,000, Charleston area $425,000, Bluffton (near Hilton Head) $500,000 to $520,000.</p>
<p><b>If you move to Florida:</b> no income tax and great winters, but <b>insurance is the catch</b>. Get an actual insurance quote for any specific house before you make an offer; coastal, older-roof and condo buildings can run $10,000 a year or more. New 2026 rule to know: Florida voters passed a big new property tax break (Amendment 3), but people who move there <b>after January 1, 2027</b> only get the normal $50,000 homestead exemption for their first 5 years. Condos over 25 years old now face mandatory inspections and reserve rules that have caused large special assessments; ask for the inspection report and reserve study before buying. Median prices: The Villages $360,000 to $380,000, Tampa $405,000, Sarasota $490,000, St. Augustine about $420,000, Naples $780,000.</p>
<p><b>Do not forget:</b> moving a 3 to 4 bedroom house costs about $4,000 to $7,700 (to SC) or $9,000 (to FL). And try a place for a month in the off-season (August in Florida or South Carolina) before you buy.</p>
<p class="src">Sources: NJ Treasury (Stay NJ, ANCHOR, Senior Freeze pages, 2026); SC Department of Revenue and county pages; Florida DOR and county property appraisers; Insurify, NerdWallet, LendingTree, Bankrate, Experian and ValuePenguin 2026 insurance averages; C2ER cost-of-living index Q1 2026; Florida Realtors, SC Realtors and Zillow (2026); moveBuddha and FreightWaves 2026 moving costs.</p>`
},
{
  id: 'travel', icon: '🧳', title: 'Travel (with Ginger)',
  body: `
<p>You said you want to travel a lot, so put a real number on it and the plan will protect it.</p>
<ul>
<li><b>A 2-week road trip for two:</b> about $2,500 to $5,000 (hotels, gas, meals, fun).</li>
<li><b>10 days in Europe for two:</b> about $7,000 to $10,000 including flights.</li>
<li><b>A 7-night cruise for two:</b> about $2,000 to $5,000 all in.</li>
<li>Many active retired couples budget <b>$10,000 to $20,000 a year</b> for travel. Enter your number under About Us.</li>
</ul>
<p><b>Ginger changes the math a little.</b> Boarding runs about $40 to $65 a night, so a 2-week trip without her costs $600 to $900 extra, and flying with a dog adds about $125 each way (and only small dogs can fly in the cabin). Road trips and RV trips are the dog-friendly bargain, and many hotel chains now allow dogs for $25 to $75 a night. Keeping a dog costs about $1,500 to $3,000 a year for food, vet visits and grooming, more as she ages. The app includes this as its own line.</p>
<p><b>Spend it early.</b> Health, not money, is what usually ends the travel years. Front-load the big trips into your 60s and early 70s; the app already assumes you will travel less after 75 and 85.</p>
<p><b>Medical note:</b> Medicare generally does not cover you outside the U.S. Medigap plans C, D, F, G, M and N include some foreign emergency coverage (80% up to $50,000 lifetime). For big overseas trips, buy travel medical insurance; it is cheap.</p>
<p class="src">Sources: Rover 2026 boarding prices; AAA and NerdWallet 2026 trip cost guides; Medicare.gov (travel outside the U.S.).</p>`
},
{
  id: 'invest', icon: '📈', title: 'Keeping the money safe (without hiding it under the mattress)',
  body: `
<p>Once you retire, you are no longer adding money, you are taking it out. That changes how your investments should look.</p>
<p><b>The three-bucket idea (simple and proven):</b></p>
<ol>
<li><b>Cash bucket:</b> 1 to 2 years of what you plan to take from savings, in a high-yield savings account, money market fund or short CDs. This is what you actually spend from. It means you never have to sell stocks in a bad year.</li>
<li><b>Steady bucket:</b> the next 5 to 8 years' worth in bonds, CDs and Treasury funds. Refills the cash bucket.</li>
<li><b>Growth bucket:</b> everything else in broad, low-cost stock funds (for example a total stock market or S&amp;P 500 index fund). This is money you will not touch for 10+ years, so it can ride out the ups and downs.</li>
</ol>
<p>For most couples in their 60s this works out to roughly <b>half in stocks, half in bonds and cash</b>. Vanguard's "Target Retirement" funds for people retiring around now hold about 50% stocks and drift down to 30% over seven years, and they do the rebalancing for you. A single target-date or balanced index fund is a perfectly good plan.</p>
<p><b>Why the first few years matter most:</b> a bad market in years 1 to 5 of retirement does far more damage than the same bad market in year 15, because you are selling shares at low prices to pay the bills. The cash bucket and a willingness to trim spending in a bad year are the cure.</p>
<p><b>What to expect from investments now:</b> Vanguard's 10-year outlook (late 2026) is roughly 5% to 7% a year for U.S. stocks and 5% to 6% for bonds, before inflation of about 2.5% to 3%. This app uses 5.5% growth and 2.7% inflation in its "Balanced" setting.</p>
<p><b>Keep fees low.</b> A fund charging 1% a year instead of 0.1% costs a $1,000,000 portfolio about $9,000 every year. Index funds from Vanguard, Fidelity and Schwab charge almost nothing.</p>
<p><b>Annuities:</b> an "immediate annuity" turns a lump sum into a guaranteed monthly check for life (about $540 to $620 a month per $100,000 for a 65-year-old couple in 2026). It can make sense for a slice of savings if you want more guaranteed income, but delaying Social Security to 70 is a better deal than any annuity you can buy, so do that first.</p>
<p class="src">Sources: Morningstar (bucket strategy, sequence-of-returns research); Vanguard Target Retirement glide path and 2026 market outlook; Schwab; CBS/Annuity.org 2026 payout rates.</p>`
},
{
  id: 'protect', icon: '🛡️', title: 'Protecting each other',
  body: `
<ul>
<li><b>Pension choices are permanent.</b> If either of you has a pension, you will be asked to pick "single life" (bigger check, stops at your death) or "joint and survivor" (smaller check, continues for your spouse). For a married couple the survivor option is almost always right. NJ public pensions (PERS/TPAF) do not get cost-of-living raises right now, so the check will not grow.</li>
<li><b>Long-term care</b> is the big uninsured risk. Medicare does not pay for help with bathing, dressing or memory care. In 2025 a home health aide averaged about $80,000 a year, assisted living $74,000, and a nursing home $115,000 to $130,000 (NJ is higher). About 7 in 10 people over 65 will need some care. Options: set aside part of the house money as a "care fund", look at hybrid life/long-term-care insurance in your early 60s, or plan on the equity in the new house as the backstop.</li>
<li><b>Paperwork that matters more than any investment:</b> a will, a durable power of attorney, a health care proxy/living will, and up-to-date <b>beneficiaries on every 401(k), IRA and life insurance policy</b> (beneficiary forms override the will). Update them when you move states.</li>
<li><b>Life insurance:</b> once the kids are grown and the mortgage is gone, you usually need less. A small policy to cover final expenses and the gap when one Social Security check stops can still make sense.</li>
<li><b>One shared list:</b> every account, where it is, roughly how much, and how to log in, kept somewhere both of you (and one trusted child) can find. Half of all couples have one person who handles the money; make sure the other person could step in tomorrow.</li>
</ul>
<p class="src">Sources: CareScout/Genworth 2025 Cost of Care Survey (March 2026); NJ Division of Pensions and Benefits Fact Sheet #5; IRS and DOL rules on spousal consent for pensions.</p>`
},
{
  id: 'scams', icon: '🚫', title: 'Scams: the few rules that keep your money safe',
  body: `
<p>Retirees are the number one target of scammers because they have savings and are polite. Four rules cover almost every scam:</p>
<ol>
<li><b>Nobody legitimate ever asks you to pay with gift cards, Bitcoin, wire transfers or by withdrawing cash for a "courier."</b> Not the IRS, not Social Security, not Medicare, not Amazon, not the police. Hang up.</li>
<li><b>Urgency is the tell.</b> "Your account is compromised, act now," "your grandson is in jail," "your computer has a virus." Real problems can wait 24 hours while you call a family member.</li>
<li><b>Never give your Social Security number, Medicare number, bank login or a code that was texted to you to anyone who called or emailed you.</b> If you think a call might be real, hang up and call the number on the back of your card or on the official website.</li>
<li><b>Do not click links in texts or emails about packages, bills, toll charges or account problems.</b> Go to the website yourself.</li>
</ol>
<p>Also: anyone who promises a guaranteed high return, pressures you to move your 401(k) into a product you do not understand, or wants to be paid with a commission on an annuity, deserves a second opinion from a <b>fee-only fiduciary</b> advisor (one who is paid by you, not by commissions). Report scams at <b>reportfraud.ftc.gov</b>.</p>
<p>And one gentle rule for the family: no big money decision gets made the same day it is proposed.</p>`
},
{
  id: 'checklist', icon: '✅', title: 'The retirement checklist (what to do and when)',
  body: `
<h3>2 to 3 years before</h3>
<ul><li>Create your <b>ssa.gov/myaccount</b> logins and check your earnings history for mistakes.</li>
<li>Track your real spending for 3 months. Put the number in this app.</li>
<li>Collect receipts and records of every improvement made to the house.</li>
<li>Decide roughly where you want to live and visit in the off-season.</li>
<li>Max out catch-up contributions if you can: in 2026 the 401(k) limit is $24,500 plus $8,000 catch-up at 50+ ($11,250 at ages 60 to 63); IRA $7,500 plus $1,100.</li>
<li>Get a one-time check-up with a fee-only financial planner (a few hundred dollars for a plan review is money well spent).</li></ul>
<h3>1 year before</h3>
<ul><li>Get 2 or 3 written home valuations from agents. Ask about pricing just under or just over $1,000,000.</li>
<li>Ask HR about COBRA costs, when coverage ends, and the pension options and deadlines if there is one.</li>
<li>Build the cash bucket: 1 to 2 years of planned withdrawals in savings.</li>
<li>Pay off credit cards and car loans.</li></ul>
<h3>6 months before</h3>
<ul><li>Apply for Social Security up to 4 months before you want the first check (only if you have decided to start it now).</li>
<li>If turning 65: enroll in Medicare Part B during your 7-month window, pick a Part D plan and a Medigap plan.</li>
<li>If under 65: price marketplace plans at GetCoveredNJ or healthcare.gov for the month after your work coverage ends.</li>
<li>Update wills, powers of attorney and beneficiaries.</li></ul>
<h3>The month you retire</h3>
<ul><li>Confirm your last paycheck, unused vacation payout and when health coverage ends.</li>
<li>Set up the 401(k) direct rollover (or leave it in place if you are under 59½ and might need the Rule of 55).</li>
<li>Set up an automatic monthly transfer from savings to checking, like a paycheck.</li>
<li>Put the sale-closing checklist in motion: senior transfer-fee form (RTF-1), GIT/REP-3 residency form, payoff letter from the mortgage company.</li></ul>
<h3>Every year after</h3>
<ul><li>Update this app with new balances in January.</li>
<li>Check Medicare plan choices each fall (October 15 to December 7).</li>
<li>Take required withdrawals on time once you reach 73 or 75.</li>
<li>After a bad market year, skip the raise.</li></ul>`
},
{
  id: 'how', icon: '🧮', title: 'How this app does the math (and what it does not do)',
  body: `
<p><b>What it does:</b> it builds a year-by-year picture from your chosen retirement date until the younger of you reaches the "plan to age" (95 in the Balanced setting). Each year it adds Social Security (adjusted for your claiming age, including spousal top-ups and inflation raises), pensions, and any continued wages; subtracts your spending (adjusted for inflation, with travel tapering after 75 and 85), housing costs for the state and house price you picked, money set aside to replace one or two cars, health costs before and after 65, and federal and state income taxes computed with 2026 rules; forces required withdrawals at 73/75; takes what is needed from cash first, then regular investments, then 401(k)/IRA, then Roth; and grows what is left. The headline number is the largest monthly "living + travel" amount that still leaves a cushion at the end.</p>
<p><b>Assumptions (Balanced):</b> 5.5% yearly growth on investments, 2.7% inflation, health costs rising 1.5 points faster than inflation, money lasting to age 95 with a 10% cushion, half of each brokerage withdrawal counted as taxable gain. Before 65 it assumes you qualify for marketplace insurance help when your taxable income is under 400% of the poverty level (and that you would take at least enough from a 401(k) to reach 100% of it, since that part is tax-free anyway). "Very careful" uses 4.5% growth, 3% inflation, age 97. "Hopeful" uses 6.5%, 2.5%, age 92.</p>
<p><b>What it does not do:</b> it does not model one spouse dying (which lowers both income and spending), markets that crash in a particular year, long-term care, inheritances, helping children, or future changes in tax law (the $6,000 senior deduction ends after 2028 and the app stops applying it then). Tax figures are close estimates, not tax advice. Prices for your investments are only as current as the last update.</p>
<p><b>Privacy:</b> everything you type stays on this device (and in any "send to my phone" link you create). Nothing is sent to a server. Keep a backup from the More screen.</p>
<p><b>Main sources used for the numbers in this app</b> (2026 figures as of November 30, 2026): IRS Rev. Proc. 2025-32 and the One Big Beautiful Bill Act senior deduction; Social Security Administration 2026 and 2027 fact sheets; CMS 2026 and 2027 Medicare premiums; KFF marketplace premium data; NJ Division of Taxation (realty transfer fee, graduated percent fee, retirement income exclusion, Stay NJ, ANCHOR, Senior Freeze); South Carolina H.4216 (Act 110 of 2026); Florida Department of Revenue; Morningstar State of Retirement Income (Dec 2025); Vanguard economic and market outlook (2026); CareScout Cost of Care Survey (2026); Tax Foundation; Insurify, NerdWallet, ValuePenguin (insurance); Zillow, Redfin, Realtytrac, Florida Realtors (home prices).</p>`
}
];
