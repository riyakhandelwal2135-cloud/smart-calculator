// ============================================================
//  SmartCalc — app.js
//  Tabs: Calculator | Unit Converter | Currency Calculator
// ============================================================

// ── TAB SWITCHING ──────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});


// ================================================================
//  1. CALCULATOR
// ================================================================
(function () {
  let expr = '0';
  let justEvaluated = false;
  const exprEl  = document.getElementById('expression');
  const resEl   = document.getElementById('result');
  const histEl  = document.getElementById('history-list');

  function render() {
    exprEl.textContent = expr;
    exprEl.classList.toggle('shrink', expr.length > 12);
    try {
      const preview = safeEval(expr);
      if (preview !== null && String(preview) !== expr) {
        resEl.textContent = '= ' + fmt(preview);
      } else {
        resEl.textContent = '';
      }
    } catch { resEl.textContent = ''; }
  }

  function safeEval(e) {
    const cleaned = e.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    try {
      const val = Function('"use strict"; return (' + cleaned + ')')();
      if (!isFinite(val)) return null;
      return val;
    } catch { return null; }
  }

  function fmt(n) {
    if (n === null || n === undefined) return '';
    if (Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-6 && n !== 0)) return n.toExponential(4);
    return +parseFloat(n.toFixed(10)).toString();
  }

  function addToHistory(expression, result) {
    const li = document.createElement('li');
    li.innerHTML = expression + ' = <span>' + result + '</span>';
    histEl.prepend(li);
    if (histEl.children.length > 10) histEl.lastChild.remove();
  }

  document.querySelector('.calc-grid').addEventListener('click', e => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const val    = btn.dataset.value;
    const action = btn.dataset.action;

    if (action === 'clear') {
      expr = '0'; justEvaluated = false; resEl.textContent = '';
    } else if (action === 'del') {
      if (justEvaluated) { expr = '0'; justEvaluated = false; }
      else expr = expr.length > 1 ? expr.slice(0, -1) : '0';
    } else if (action === 'equals') {
      const result = safeEval(expr);
      if (result !== null) {
        addToHistory(expr, fmt(result));
        expr = String(fmt(result));
        justEvaluated = true;
        resEl.textContent = '';
      } else {
        resEl.textContent = 'Error';
      }
    } else if (val !== undefined) {
      const isOp = ['+', '-', '*', '/', '%'].includes(val);
      if (justEvaluated && !isOp) { expr = val; justEvaluated = false; }
      else if (justEvaluated && isOp) { justEvaluated = false; expr += val; }
      else if (expr === '0' && !isOp && val !== '.') { expr = val; }
      else { expr += val; }
    }
    render();
  });

  // Keyboard support
  document.addEventListener('keydown', e => {
    const map = { Enter: 'equals', Backspace: 'del', Escape: 'clear' };
    const allowed = '0123456789.+-*/%';
    if (map[e.key]) {
      document.querySelector(`[data-action="${map[e.key]}"]`)?.click();
    } else if (allowed.includes(e.key)) {
      document.querySelector(`[data-value="${e.key}"]`)?.click();
    }
  });

  render();
})();


// ================================================================
//  2. UNIT CONVERTER
// ================================================================
(function () {
  const units = {
    length: {
      label: 'Length',
      units: ['Meter', 'Kilometer', 'Centimeter', 'Millimeter', 'Mile', 'Yard', 'Foot', 'Inch', 'Nautical Mile'],
      toBase: { Meter:1, Kilometer:1000, Centimeter:0.01, Millimeter:0.001, Mile:1609.344, Yard:0.9144, Foot:0.3048, Inch:0.0254, 'Nautical Mile':1852 }
    },
    weight: {
      label: 'Weight',
      units: ['Kilogram', 'Gram', 'Milligram', 'Pound', 'Ounce', 'Ton', 'Stone'],
      toBase: { Kilogram:1, Gram:0.001, Milligram:0.000001, Pound:0.453592, Ounce:0.0283495, Ton:1000, Stone:6.35029 }
    },
    temp: {
      label: 'Temperature',
      units: ['Celsius', 'Fahrenheit', 'Kelvin'],
      toBase: null // special handling
    },
    speed: {
      label: 'Speed',
      units: ['m/s', 'km/h', 'mph', 'knot', 'ft/s'],
      toBase: { 'm/s':1, 'km/h':0.277778, 'mph':0.44704, 'knot':0.514444, 'ft/s':0.3048 }
    },
    area: {
      label: 'Area',
      units: ['m²', 'km²', 'cm²', 'ft²', 'in²', 'acre', 'hectare'],
      toBase: { 'm²':1, 'km²':1e6, 'cm²':0.0001, 'ft²':0.092903, 'in²':0.00064516, 'acre':4046.86, 'hectare':10000 }
    },
    volume: {
      label: 'Volume',
      units: ['Liter', 'Milliliter', 'Cubic Meter', 'Gallon (US)', 'Pint (US)', 'Cup (US)', 'Fluid Oz (US)', 'Tablespoon', 'Teaspoon'],
      toBase: { 'Liter':1, 'Milliliter':0.001, 'Cubic Meter':1000, 'Gallon (US)':3.78541, 'Pint (US)':0.473176, 'Cup (US)':0.24, 'Fluid Oz (US)':0.0295735, 'Tablespoon':0.0147868, 'Teaspoon':0.00492892 }
    }
  };

  const fromSel = document.getElementById('unit-from-sel');
  const toSel   = document.getElementById('unit-to-sel');
  const fromVal = document.getElementById('unit-from-val');
  const toVal   = document.getElementById('unit-to-val');
  const formula = document.getElementById('unit-formula');
  let currentCat = 'length';

  function populateSelects(cat) {
    const list = units[cat].units;
    [fromSel, toSel].forEach((sel, i) => {
      sel.innerHTML = '';
      list.forEach((u, idx) => {
        const opt = document.createElement('option');
        opt.value = u; opt.textContent = u;
        if (i === 0 && idx === 0) opt.selected = true;
        if (i === 1 && idx === 1) opt.selected = true;
        sel.appendChild(opt);
      });
    });
    convert();
  }

  function convertTemp(val, from, to) {
    let celsius;
    if (from === 'Celsius')    celsius = val;
    else if (from === 'Fahrenheit') celsius = (val - 32) * 5/9;
    else celsius = val - 273.15;
    if (to === 'Celsius')    return celsius;
    if (to === 'Fahrenheit') return celsius * 9/5 + 32;
    return celsius + 273.15;
  }

  function convert() {
    const val  = parseFloat(fromVal.value);
    const from = fromSel.value;
    const to   = toSel.value;
    if (isNaN(val)) { toVal.value = ''; formula.textContent = ''; return; }

    let result;
    if (currentCat === 'temp') {
      result = convertTemp(val, from, to);
      formula.textContent = `${val} ${from} → ${+result.toFixed(6)} ${to}`;
    } else {
      const tb = units[currentCat].toBase;
      result = val * tb[from] / tb[to];
      formula.textContent = `1 ${from} = ${+(tb[from]/tb[to]).toFixed(8)} ${to}`;
    }
    toVal.value = +result.toFixed(8);
  }

  document.getElementById('unit-categories').addEventListener('click', e => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    document.querySelectorAll('#unit-categories .pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    currentCat = pill.dataset.cat;
    populateSelects(currentCat);
  });

  document.getElementById('unit-swap').addEventListener('click', () => {
    const tmp = fromSel.value;
    fromSel.value = toSel.value;
    toSel.value   = tmp;
    const tmpV = fromVal.value;
    fromVal.value = toVal.value;
    toVal.value   = '';
    convert();
  });

  fromVal.addEventListener('input', convert);
  fromSel.addEventListener('change', convert);
  toSel.addEventListener('change', convert);

  populateSelects('length');
})();


// ================================================================
//  3. CURRENCY CALCULATOR
// ================================================================
(function () {
  const CURRENCIES = [
    { code:'USD', flag:'🇺🇸', name:'US Dollar' },
    { code:'EUR', flag:'🇪🇺', name:'Euro' },
    { code:'GBP', flag:'🇬🇧', name:'British Pound' },
    { code:'INR', flag:'🇮🇳', name:'Indian Rupee' },
    { code:'JPY', flag:'🇯🇵', name:'Japanese Yen' },
    { code:'CAD', flag:'🇨🇦', name:'Canadian Dollar' },
    { code:'AUD', flag:'🇦🇺', name:'Australian Dollar' },
    { code:'CHF', flag:'🇨🇭', name:'Swiss Franc' },
    { code:'CNY', flag:'🇨🇳', name:'Chinese Yuan' },
    { code:'SGD', flag:'🇸🇬', name:'Singapore Dollar' },
    { code:'AED', flag:'🇦🇪', name:'UAE Dirham' },
    { code:'MXN', flag:'🇲🇽', name:'Mexican Peso' },
    { code:'BRL', flag:'🇧🇷', name:'Brazilian Real' },
    { code:'KRW', flag:'🇰🇷', name:'South Korean Won' },
    { code:'SEK', flag:'🇸🇪', name:'Swedish Krona' },
    { code:'NOK', flag:'🇳🇴', name:'Norwegian Krone' },
  ];

  let rates = {};
  let ratesLoaded = false;
  const statusEl  = document.getElementById('rate-status');
  const rateInfo  = document.getElementById('rate-info');
  const gridEl    = document.getElementById('currency-grid');
  const fromSel   = document.getElementById('cur-from-sel');
  const toSel     = document.getElementById('cur-to-sel');
  const fromVal   = document.getElementById('cur-from-val');
  const toVal     = document.getElementById('cur-to-val');

  // Populate selects
  CURRENCIES.forEach((c, i) => {
    [fromSel, toSel].forEach((sel, si) => {
      const opt = document.createElement('option');
      opt.value = c.code;
      opt.textContent = c.flag + ' ' + c.code + ' – ' + c.name;
      if (i === 0 && si === 0) opt.selected = true;
      if (i === 3 && si === 1) opt.selected = true; // INR default for to
      sel.appendChild(opt);
    });
  });

  async function fetchRates() {
    try {
      // Free, no-key API — rates relative to USD
      const res  = await fetch('https://open.er-api.com/v6/latest/USD');
      const data = await res.json();
      if (data.result === 'success') {
        rates = data.rates;
        ratesLoaded = true;
        const updated = new Date(data.time_last_update_utc).toLocaleString();
        statusEl.textContent = '● Live rates — updated ' + updated;
        statusEl.className   = 'rate-status live';
        renderGrid();
        convert();
      } else { throw new Error(); }
    } catch {
      statusEl.textContent = '⚠ Could not load live rates — using approximate fallback';
      statusEl.className   = 'rate-status error';
      // Approximate fallback rates (relative to USD)
      rates = { USD:1, EUR:0.92, GBP:0.79, INR:83.5, JPY:149.5, CAD:1.36, AUD:1.53, CHF:0.9, CNY:7.24, SGD:1.34, AED:3.67, MXN:17.1, BRL:4.97, KRW:1330, SEK:10.4, NOK:10.6 };
      ratesLoaded = true;
      renderGrid();
      convert();
    }
  }

  function convert() {
    if (!ratesLoaded) return;
    const val  = parseFloat(fromVal.value);
    const from = fromSel.value;
    const to   = toSel.value;
    if (isNaN(val)) { toVal.value = ''; rateInfo.innerHTML = ''; return; }
    const usd    = val / rates[from];
    const result = usd * rates[to];
    toVal.value  = result.toFixed(4);
    const rate1  = (rates[to] / rates[from]).toFixed(6);
    rateInfo.innerHTML = `1 <span>${from}</span> = <span>${rate1} ${to}</span>`;
  }

  function renderGrid() {
    gridEl.innerHTML = '';
    const base = fromSel.value || 'USD';
    const baseRate = rates[base] || 1;
    const show = ['EUR','GBP','INR','JPY','CAD','AUD','CHF','CNY'];
    show.forEach(code => {
      if (code === base) return;
      const cur  = CURRENCIES.find(c => c.code === code);
      const rate = (rates[code] / baseRate).toFixed(4);
      const card = document.createElement('div');
      card.className = 'currency-card';
      card.innerHTML = `
        <span class="cc-flag">${cur.flag}</span>
        <span class="cc-code">${code}</span>
        <span class="cc-rate">${rate}</span>
      `;
      gridEl.appendChild(card);
    });
  }

  document.getElementById('cur-swap').addEventListener('click', () => {
    const tmp = fromSel.value;
    fromSel.value = toSel.value;
    toSel.value   = tmp;
    const tmpV = fromVal.value;
    fromVal.value = toVal.value;
    toVal.value   = '';
    convert();
    renderGrid();
  });

  fromVal.addEventListener('input', convert);
  fromSel.addEventListener('change', () => { convert(); renderGrid(); });
  toSel.addEventListener('change', convert);

  fetchRates();
})();