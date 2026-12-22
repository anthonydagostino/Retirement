# Our Retirement Plan

A simple, private retirement planner built for two people who are about to retire, sell a house in
New Jersey, downsize somewhere in New Jersey, South Carolina or Florida, travel a lot, and bring
the dog. It answers one question on the first screen:

> **If we stop working on this date, how much could we spend each month, after taxes, health
> insurance and house costs, with the money lasting to age 95?**

Everything else (sliders for the retirement date, the house sale price, the state, the new home price,
Social Security ages) updates that number instantly.

It is a plain web page: no accounts, no server, nothing leaves the device. It works on a computer
and can be installed on an iPhone where it keeps working offline.

## Using it

### On a computer
Open the published site (see "Publishing" below) in any browser. The first visit offers a 10-minute
step-by-step setup. The numbers are saved in that browser.

### On an iPhone (offline)
1. Open the same address in **Safari**.
2. Tap **Share** (the square with an arrow), then **Add to Home Screen**, then **Add**.
3. It now opens like an app and works with no internet connection.

### Moving the numbers between devices
Data lives only on the device it was typed on. Under **More**, tap **Send to my phone / computer**.
That makes a link containing the whole plan; text or email it to yourself and open it on the other
device. **Save a backup file** on the same screen keeps a copy.

## What goes in

Amounts start blank. Until the required ones are entered, the Home screen lists what is still needed
instead of showing a dollar answer.

- **About Us:** names, birthdays, pay, Social Security estimates (from ssa.gov/myaccount), pensions,
  monthly spending, travel budget, dog budget, car replacement.
- **Our Money:** each 401(k), IRA, Roth, brokerage and savings account. Enter just a balance, or list
  the funds and share counts so prices update automatically.
- **House:** likely sale price range for the current house, mortgage, purchase price and
  improvements (for the capital gains calculation), the price range for the next home, HOA.

## What the math includes (tax year 2026 rules)

- Federal income tax (2026 brackets, standard deduction, 65+ additions, the temporary $6,000 senior
  deduction through 2028, capital gains rates, taxation of Social Security).
- State income tax: NJ brackets with the retirement income exclusion and no tax on Social Security;
  SC 1.99%/5.21% with the 65+, retirement, capital gain and income-adjusted deductions; FL none.
- Social Security early/late claiming factors, spousal top-up, cost-of-living raises, and the
  earnings test logic (no early claiming while still working).
- Medicare at 65 (Part B $202.90, Part D, Medigap Plan G by state) and marketplace insurance before
  65 with the post-2025 subsidy rules (400% of poverty cliff).
- Required minimum distributions at 73 or 75 (IRS Uniform Lifetime Table).
- NJ seller costs: commission, Realty Transfer Fee with the 62+ senior discount, the 1% Graduated
  Percent Fee on sales over $1,000,000 (seller pays since July 2025), attorney, the $500,000
  capital-gain exclusion, buyer closing costs and moving.
- One or two cars, replaced on a schedule (two by default; you enter the price, saved for evenly
  each year).
- Housing costs by state (property tax rate, insurance, HOA, upkeep), travel tapering after 75 and
  85, inflation, and portfolio growth. Withdrawals come from cash, then brokerage, then 401(k)/IRA,
  then Roth.

The headline number is found by running the whole year-by-year projection and searching for the
largest level monthly "living + travel" amount that still leaves a cushion at the end. The
"How careful" setting (More) switches between 4.5% / 5.5% / 6.5% growth assumptions.

All rates live in `js/constants.js` with comments. Update that file once a year.

## Live prices

Browsers cannot call Yahoo Finance directly, so prices come from three layers:

1. **`prices.json`**, refreshed a few times a day by the GitHub Actions workflow
   `.github/workflows/prices.yml` (it runs `scripts/fetch_prices.py` over the symbols in
   `symbols.txt`). Add the fund symbols you own to `symbols.txt`. Scheduled workflows only run on
   the repository's **default branch**.
2. Optional free API keys pasted under **More**: Finnhub (stocks and ETFs, live) and Alpha Vantage
   (mutual fund prices, once a day, 25 lookups per day).
3. Typing the price in from a statement.

## Publishing (GitHub Pages)

`.github/workflows/pages.yml` publishes the site on every push and after
each price update. One-time setup in the repository:
**Settings > Pages > Build and deployment > Source: GitHub Actions**. The site then lives at
`https://<user>.github.io/<repo>/`.

## Privacy

The code and the published site are public, so never commit anyone's real details (names, birthdays,
addresses, balances). Everything typed into the app stays in that browser's storage. A content security
policy in `index.html` stops the page from contacting anything except this site and the two optional
price services, and only the files the app needs are published.

## Files

```
index.html            app shell and navigation
styles.css            large-type, big-button styling (light and dark)
js/constants.js       2026 tax, Social Security, Medicare, NJ sale and state cost figures
js/calc.js            the projection engine (pure functions, testable in Node)
js/prices.js          price lookup layers
js/charts.js          inline SVG chart helpers
js/advice.js          the plain-English advice content
js/ui.js, js/app.js   screens, wizard, storage, share links
sw.js                 service worker for offline use
manifest.webmanifest  install metadata for phones
prices.json           price snapshot written by the workflow
symbols.txt           symbols the workflow fetches
scripts/fetch_prices.py
```

This is general information and estimates, not tax, legal or investment advice.
