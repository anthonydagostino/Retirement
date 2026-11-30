#!/usr/bin/env python3
"""Fetch latest prices/NAVs for the symbols in symbols.txt and write prices.json.

Runs on GitHub Actions (see .github/workflows/prices.yml). Uses yfinance, which reads the same
Yahoo Finance data the app cannot reach directly from a browser. Safe to run by hand:
    pip install "yfinance>=0.2.60" curl_cffi
    python scripts/fetch_prices.py symbols.txt prices.json
"""
import json, sys, time
from pathlib import Path

def load_symbols(path):
    out = []
    for line in Path(path).read_text().splitlines():
        s = line.split('#', 1)[0].strip().upper()
        if s and s not in out:
            out.append(s)
    return out

def to_epoch(value):
    """yfinance returns the market time as a pandas Timestamp, a datetime, or an int."""
    if value is None:
        return int(time.time())
    if hasattr(value, 'timestamp'):
        try:
            return int(value.timestamp())
        except Exception:
            return int(time.time())
    try:
        return int(value)
    except Exception:
        return int(time.time())

def main():
    src, dst = (sys.argv + ['symbols.txt', 'prices.json'])[1:3]
    symbols = load_symbols(src)
    previous = {}
    try:
        previous = json.loads(Path(dst).read_text()).get('quotes', {})
    except Exception:
        pass
    import yfinance as yf
    quotes = {}
    for sym in symbols:
        try:
            t = yf.Ticker(sym)
            meta = {}
            try:
                meta = t.get_history_metadata() or {}
            except Exception:
                meta = {}
            price = meta.get('regularMarketPrice')
            if not price:
                hist = t.history(period='5d')
                if len(hist):
                    price = float(hist['Close'].iloc[-1])
            if not price:
                raise ValueError('no price')
            prev = meta.get('chartPreviousClose') or meta.get('previousClose')
            quotes[sym] = {
                'price': round(float(price), 4),
                'prevClose': round(float(prev), 4) if prev else None,
                'name': str(meta.get('longName') or meta.get('shortName') or sym),
                'type': str(meta.get('instrumentType') or ''),
                'currency': str(meta.get('currency') or 'USD'),
                'asOf': to_epoch(meta.get('regularMarketTime')),
            }
        except Exception as e:  # keep the last good value rather than dropping the symbol
            if sym in previous:
                quotes[sym] = previous[sym]
            print(f'warn: {sym}: {e}', file=sys.stderr)
        time.sleep(0.8)
    out = {'updated': int(time.time()), 'source': 'yfinance', 'quotes': quotes}
    Path(dst).write_text(json.dumps(out, indent=1, sort_keys=True, default=str) + '\n')
    print(f'wrote {len(quotes)} of {len(symbols)} symbols to {dst}')

if __name__ == '__main__':
    main()
