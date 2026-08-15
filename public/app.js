(() => {
  'use strict';

  const SATS_PER_BTC = 100_000_000;
  const PRICE_REFRESH_MS = 60_000; // auto-refresh every 60s
  const API_URL =
    'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,eur';

  // State
  let prices = { eur: null, usd: null };
  let activeField = 'eur';
  let refreshTimer = null;

  // DOM
  const fields = {
    eur: document.getElementById('eur'),
    usd: document.getElementById('usd'),
    sats: document.getElementById('sats'),
    btc: document.getElementById('btc'),
  };
  const priceInfo = document.getElementById('price-info');
  const refreshBtn = document.getElementById('refresh-btn');

  // ── Price fetching ────────────────────────────────────────────

  async function fetchPrices() {
    try {
      refreshBtn.classList.add('spinning');
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      prices.eur = data.bitcoin.eur;
      prices.usd = data.bitcoin.usd;

      const fmtEur = prices.eur.toLocaleString('de-DE', { maximumFractionDigits: 0 });
      const fmtUsd = prices.usd.toLocaleString('en-US', { maximumFractionDigits: 0 });
      priceInfo.textContent = `1 BTC = €${fmtEur} / $${fmtUsd}`;

      // Re-compute from whichever field was last active
      if (activeField) convert(activeField);
    } catch (err) {
      console.error('Price fetch failed:', err);
      priceInfo.textContent = 'Price unavailable – retrying…';
    } finally {
      setTimeout(() => refreshBtn.classList.remove('spinning'), 600);
    }
  }

  function startAutoRefresh() {
    if (refreshTimer) clearInterval(refreshTimer);
    refreshTimer = setInterval(fetchPrices, PRICE_REFRESH_MS);
  }

  // ── Conversion logic ─────────────────────────────────────────

  function parseNum(str) {
    if (!str) return 0;
    // Allow comma as decimal separator, strip spaces
    const cleaned = str.replace(/\s/g, '').replace(',', '.');
    const n = parseFloat(cleaned);
    return isNaN(n) ? 0 : n;
  }

  function fmt(value, decimals) {
    if (value === 0) return '';
    // Avoid scientific notation; cap decimal places
    return parseFloat(value.toFixed(decimals)).toString();
  }

  function convert(source) {
    if (!prices.eur || !prices.usd) return;

    const val = parseNum(fields[source].value);
    let btcValue;

    switch (source) {
      case 'btc':
        btcValue = val;
        break;
      case 'sats':
        btcValue = val / SATS_PER_BTC;
        break;
      case 'eur':
        btcValue = val / prices.eur;
        break;
      case 'usd':
        btcValue = val / prices.usd;
        break;
    }

    // Update all fields except the source
    if (source !== 'btc') fields.btc.value = fmt(btcValue, 8);
    if (source !== 'sats') fields.sats.value = fmt(btcValue * SATS_PER_BTC, 0);
    if (source !== 'eur') fields.eur.value = fmt(btcValue * prices.eur, 2);
    if (source !== 'usd') fields.usd.value = fmt(btcValue * prices.usd, 2);
  }

  // ── Event wiring ──────────────────────────────────────────────

  for (const [name, input] of Object.entries(fields)) {
    input.addEventListener('input', () => {
      activeField = name;
      convert(name);
    });
    // Select all text on focus for easy overwrite
    input.addEventListener('focus', () => input.select());
  }

  refreshBtn.addEventListener('click', () => {
    fetchPrices();
    startAutoRefresh(); // reset timer on manual refresh
  });

  // ── Init ──────────────────────────────────────────────────────
  fetchPrices();
  startAutoRefresh();
})();
