/* Live prices. Three layers, tried in order:
   1. prices.json in this folder (refreshed by the GitHub Actions job in .github/workflows/prices.yml)
   2. The family's own free API keys, if entered under More: Finnhub (stocks/ETFs) and Alpha Vantage (mutual funds)
   3. A price typed in by hand
   Yahoo Finance cannot be called from a web page (no CORS header), which is why layer 1 exists. */
const Prices = (() => {
  const DAY = 86400000;
  let snapshot = null, snapshotLoadedAt = 0;

  // Common funds, so the app can show a name (and validate a symbol) even offline
  const KNOWN = {
    VTI: 'Vanguard Total Stock Market ETF', VOO: 'Vanguard S&P 500 ETF', VXUS: 'Vanguard Total International Stock ETF', BND: 'Vanguard Total Bond Market ETF',
    BNDX: 'Vanguard Total International Bond ETF', VTSAX: 'Vanguard Total Stock Market Index Admiral', VFIAX: 'Vanguard 500 Index Admiral', VBTLX: 'Vanguard Total Bond Market Index Admiral',
    VTIAX: 'Vanguard Total International Stock Index Admiral', VWELX: 'Vanguard Wellington', VWINX: 'Vanguard Wellesley Income', VBIAX: 'Vanguard Balanced Index Admiral',
    VMFXX: 'Vanguard Federal Money Market', VTINX: 'Vanguard Target Retirement Income', VTTVX: 'Vanguard Target Retirement 2025', VTHRX: 'Vanguard Target Retirement 2030',
    VTTHX: 'Vanguard Target Retirement 2035', VFORX: 'Vanguard Target Retirement 2040', VYM: 'Vanguard High Dividend Yield ETF', VIG: 'Vanguard Dividend Appreciation ETF',
    FXAIX: 'Fidelity 500 Index', FSKAX: 'Fidelity Total Market Index', FTIHX: 'Fidelity Total International Index', FXNAX: 'Fidelity U.S. Bond Index',
    FZROX: 'Fidelity ZERO Total Market Index', FBALX: 'Fidelity Balanced', FCNTX: 'Fidelity Contrafund', FDRXX: 'Fidelity Government Cash Reserves', SPAXX: 'Fidelity Government Money Market',
    FFFDX: 'Fidelity Freedom 2020', FFFEX: 'Fidelity Freedom 2025', FFFEX_: '', FFTHX: 'Fidelity Freedom 2030', FFTWX: 'Fidelity Freedom 2035', FFKDX: 'Fidelity Freedom Index 2025',
    FPIFX: 'Fidelity Freedom Index 2030', FIHFX: 'Fidelity Freedom Index 2035', FXIFX: 'Fidelity Freedom Index 2040',
    SWPPX: 'Schwab S&P 500 Index', SWTSX: 'Schwab Total Stock Market Index', SWAGX: 'Schwab U.S. Aggregate Bond Index', SCHD: 'Schwab U.S. Dividend Equity ETF', SCHB: 'Schwab U.S. Broad Market ETF',
    SPY: 'SPDR S&P 500 ETF', IVV: 'iShares Core S&P 500 ETF', ITOT: 'iShares Core S&P Total U.S. Stock ETF', AGG: 'iShares Core U.S. Aggregate Bond ETF', IEFA: 'iShares Core MSCI EAFE ETF',
    QQQ: 'Invesco QQQ Trust', DIA: 'SPDR Dow Jones Industrial Average ETF', GLD: 'SPDR Gold Shares', TIP: 'iShares TIPS Bond ETF', VTIP: 'Vanguard Short-Term Inflation-Protected ETF',
    BSV: 'Vanguard Short-Term Bond ETF', VCSH: 'Vanguard Short-Term Corporate Bond ETF', SGOV: 'iShares 0-3 Month Treasury Bond ETF', BIL: 'SPDR Bloomberg 1-3 Month T-Bill ETF',
    AAPL: 'Apple', MSFT: 'Microsoft', AMZN: 'Amazon', GOOGL: 'Alphabet (Google)', NVDA: 'NVIDIA', META: 'Meta Platforms', TSLA: 'Tesla', BRKB: 'Berkshire Hathaway B', 'BRK-B': 'Berkshire Hathaway B',
    JNJ: 'Johnson & Johnson', JPM: 'JPMorgan Chase', PG: 'Procter & Gamble', KO: 'Coca-Cola', PFE: 'Pfizer', XOM: 'Exxon Mobil', VZ: 'Verizon', T: 'AT&T', WMT: 'Walmart', HD: 'Home Depot',
    MRK: 'Merck', ABBV: 'AbbVie', CVX: 'Chevron', PEP: 'PepsiCo', COST: 'Costco', DIS: 'Disney', IBM: 'IBM', INTC: 'Intel', BAC: 'Bank of America', WFC: 'Wells Fargo', UNH: 'UnitedHealth',
    CVS: 'CVS Health', MCD: "McDonald's", NKE: 'Nike', BA: 'Boeing', GE: 'GE Aerospace', LMT: 'Lockheed Martin', RTX: 'RTX', HON: 'Honeywell', O: 'Realty Income', PRU: 'Prudential', MET: 'MetLife'
  };
  delete KNOWN.FFFEX_;
  const MUTUAL_FUND = (sym) => /^[A-Z]{4}X$/.test(sym);

  function norm(sym) { return String(sym || '').trim().toUpperCase().replace(/\s+/g, ''); }
  function knownName(sym) { return KNOWN[norm(sym)] || ''; }

  async function loadSnapshot(force) {
    if (snapshot && !force && Date.now() - snapshotLoadedAt < 10 * 60000) return snapshot;
    try {
      const r = await fetch('prices.json', { cache: 'no-cache' });
      if (r.ok) { snapshot = await r.json(); snapshotLoadedAt = Date.now(); }
    } catch (e) { /* offline */ }
    return snapshot;
  }

  async function fromSnapshot(sym) {
    const s = await loadSnapshot();
    if (!s || !s.quotes || !s.quotes[sym]) return null;
    const q = s.quotes[sym];
    if (!(q.price > 0)) return null;
    return { symbol: sym, price: q.price, prevClose: q.prevClose, name: q.name || knownName(sym), asOf: q.asOf ? new Date(q.asOf * 1000).toISOString() : (s.updated ? new Date(s.updated * 1000).toISOString() : null), source: 'auto' };
  }

  async function fromFinnhub(sym, key) {
    if (!key) return null;
    const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(sym)}&token=${encodeURIComponent(key)}`);
    if (!r.ok) throw new Error('Finnhub ' + r.status);
    const q = await r.json();
    if (!(q.c > 0)) return null;
    return { symbol: sym, price: q.c, prevClose: q.pc, name: knownName(sym), asOf: q.t ? new Date(q.t * 1000).toISOString() : new Date().toISOString(), source: 'finnhub' };
  }

  async function fromAlphaVantage(sym, key) {
    if (!key) return null;
    const cacheKey = 'av:' + sym;
    try {
      const c = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (c && Date.now() - c.fetchedAt < DAY) return c.q;
    } catch (e) {}
    const r = await fetch(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(sym)}&apikey=${encodeURIComponent(key)}`);
    const j = await r.json();
    if (j.Information || j.Note) throw new Error('Alpha Vantage daily limit reached');
    const g = j['Global Quote'];
    if (!g || !(+g['05. price'] > 0)) return null;
    const q = { symbol: sym, price: +g['05. price'], prevClose: +g['08. previous close'], name: knownName(sym), asOf: g['07. latest trading day'], source: 'alphavantage' };
    try { localStorage.setItem(cacheKey, JSON.stringify({ fetchedAt: Date.now(), q })); } catch (e) {}
    return q;
  }

  // Try every layer for one symbol. Returns a quote or null. Errors are collected, not thrown.
  async function lookup(symbol, settings = {}, errors = []) {
    const sym = norm(symbol);
    if (!sym) return null;
    try { const q = await fromSnapshot(sym); if (q) return q; } catch (e) { errors.push(e.message); }
    const fh = settings.finnhubKey, av = settings.avKey;
    if (MUTUAL_FUND(sym)) {
      try { const q = await fromAlphaVantage(sym, av); if (q) return q; } catch (e) { errors.push(e.message); }
      try { const q = await fromFinnhub(sym, fh); if (q) return q; } catch (e) { errors.push(e.message); }
    } else {
      try { const q = await fromFinnhub(sym, fh); if (q) return q; } catch (e) { errors.push(e.message); }
      try { const q = await fromAlphaVantage(sym, av); if (q) return q; } catch (e) { errors.push(e.message); }
    }
    return null;
  }

  // Update every holding in the plan. Returns { updated, failed: [symbols], errors }
  async function refreshAll(plan, settings) {
    await loadSnapshot(true);
    const errors = [];
    let updated = 0; const failed = [];
    const seen = {};
    for (const a of plan.accounts || []) {
      for (const h of a.holdings || []) {
        const sym = norm(h.symbol);
        if (!sym) continue;
        if (!(sym in seen)) seen[sym] = await lookup(sym, settings, errors);
        const q = seen[sym];
        if (q) {
          h.symbol = sym; h.price = q.price; h.priceAsOf = q.asOf; h.priceSource = q.source;
          if (q.name && !h.name) h.name = q.name;
          updated++;
        } else if (!failed.includes(sym)) failed.push(sym);
      }
    }
    return { updated, failed, errors: [...new Set(errors)] };
  }

  function snapshotInfo() { return snapshot ? { updated: snapshot.updated ? new Date(snapshot.updated * 1000) : null, count: Object.keys(snapshot.quotes || {}).length, symbols: Object.keys(snapshot.quotes || {}) } : null; }

  return { lookup, refreshAll, loadSnapshot, knownName, norm, snapshotInfo, KNOWN, MUTUAL_FUND };
})();
