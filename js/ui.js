/* UI helpers: formatting, sheets, toasts, form controls. */
const UI = (() => {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (v, opts = {}) => {
    const n = Math.round(Number(v) || 0);
    const s = Math.abs(n).toLocaleString('en-US');
    return (n < 0 ? '-$' : '$') + s + (opts.suffix || '');
  };
  const money0 = money;
  const moneyK = (v) => Charts.fmtK(Math.abs(v)).replace('$', v < 0 ? '-$' : '$');
  const pct = (v, d = 1) => (Number(v) || 0).toFixed(d) + '%';
  const dateLong = (d) => d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const dateShort = (d) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const ageStr = (a) => Number.isFinite(a) ? Math.floor(a) : '?';
  const num = Calc.num;

  // money text input (keeps commas while typing is off focus)
  // askZero: the box must be answered, so a saved 0 is shown as 0 and an unanswered box stays blank
  function moneyInput({ id, value, placeholder, help, label, step, askZero }) {
    return `<div class="field">${label ? `<label for="${id}">${esc(label)}</label>` : ''}${help ? `<p class="help">${help}</p>` : ''}
      <div class="money-wrap"><input class="input money" id="${id}" inputmode="decimal" autocomplete="off" placeholder="${esc(placeholder || (askZero ? '' : '0'))}" value="${value || (askZero && value === 0) ? Number(value).toLocaleString('en-US') : ''}"></div></div>`;
  }
  function textInput({ id, value, placeholder, help, label, type = 'text', inputmode }) {
    return `<div class="field">${label ? `<label for="${id}">${esc(label)}</label>` : ''}${help ? `<p class="help">${help}</p>` : ''}
      <input class="input" type="${type}" id="${id}" ${inputmode ? `inputmode="${inputmode}"` : ''} placeholder="${esc(placeholder || '')}" value="${esc(value == null ? '' : value)}"></div>`;
  }
  function selectInput({ id, value, label, help, options }) {
    return `<div class="field">${label ? `<label for="${id}">${esc(label)}</label>` : ''}${help ? `<p class="help">${help}</p>` : ''}
      <select class="input" id="${id}">${options.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
  }
  function choices({ name, value, options, sub }) {
    return `<div class="choices" data-choice="${esc(name)}">${options.map(o => `<button type="button" class="choice ${String(o.value) === String(value) ? 'active' : ''}" data-value="${esc(o.value)}">${esc(o.label)}${o.sub ? `<span class="sub">${esc(o.sub)}</span>` : ''}</button>`).join('')}</div>`;
  }
  function readMoney(root, id) {
    const el = root.querySelector('#' + id); if (!el) return 0;
    return num(String(el.value).replace(/[^0-9.\-]/g, ''), 0);
  }
  // like readMoney, but null when left blank (so "not answered yet" differs from 0)
  function readMoneyOrBlank(root, id) { return /[0-9]/.test(readText(root, id)) ? readMoney(root, id) : null; }
  function readText(root, id) { const el = root.querySelector('#' + id); return el ? el.value.trim() : ''; }
  function readNum(root, id, d = 0) { const el = root.querySelector('#' + id); return el ? num(el.value, d) : d; }
  function wireMoneyFormatting(root) {
    root.querySelectorAll('input.money').forEach(inp => {
      inp.addEventListener('focus', () => { inp.value = inp.value.replace(/[^0-9.\-]/g, ''); inp.select(); });
      inp.addEventListener('blur', () => { const v = num(inp.value.replace(/[^0-9.\-]/g, ''), NaN); inp.value = Number.isFinite(v) ? v.toLocaleString('en-US') : ''; });
    });
  }
  function wireChoices(root, onChange) {
    root.querySelectorAll('[data-choice]').forEach(group => {
      group.addEventListener('click', (e) => {
        const b = e.target.closest('.choice'); if (!b) return;
        group.querySelectorAll('.choice').forEach(x => x.classList.toggle('active', x === b));
        onChange(group.dataset.choice, b.dataset.value);
      });
    });
  }

  // bottom sheet / modal
  let sheetEl = null;
  function sheet(html, { onClose } = {}) {
    closeSheet();
    const host = document.getElementById('sheetHost');
    host.innerHTML = `<div class="sheet-bg"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
    sheetEl = host.firstElementChild;
    sheetEl.addEventListener('click', (e) => { if (e.target === sheetEl) { closeSheet(); onClose && onClose(); } });
    wireMoneyFormatting(sheetEl);
    document.body.style.overflow = 'hidden';
    return sheetEl.querySelector('.sheet');
  }
  function closeSheet() { const host = document.getElementById('sheetHost'); host.innerHTML = ''; sheetEl = null; document.body.style.overflow = ''; }
  function confirmSheet({ title, text, okLabel = 'Yes', danger = false }) {
    return new Promise(resolve => {
      const s = sheet(`<h2>${esc(title)}</h2><p>${text}</p><div class="btn-row"><button class="btn ghost" id="cNo">Cancel</button><button class="btn ${danger ? 'danger' : ''}" id="cYes">${esc(okLabel)}</button></div>`, { onClose: () => resolve(false) });
      s.querySelector('#cNo').onclick = () => { closeSheet(); resolve(false); };
      s.querySelector('#cYes').onclick = () => { closeSheet(); resolve(true); };
    });
  }
  let toastTimer = null;
  function toast(msg, ms = 2600) {
    const host = document.getElementById('toastHost');
    host.innerHTML = `<div class="toast">${esc(msg)}</div>`;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { host.innerHTML = ''; }, ms);
  }

  function sliderField({ id, label, min, max, step, value, format, sub }) {
    return `<div class="slider-field" data-slider="${id}">
      <div class="top"><span class="label"><b>${esc(label)}</b></span><span class="val editable" id="${id}Val" title="Tap to type a number">${format(value)}</span></div>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${esc(label)}">
      ${sub ? `<div class="sub" id="${id}Sub">${sub}</div>` : ''}</div>`;
  }

  return { esc, money, money0, moneyK, pct, dateLong, dateShort, ageStr, num, moneyInput, textInput, selectInput, choices, readMoney, readMoneyOrBlank, readText, readNum, wireMoneyFormatting, wireChoices, sheet, closeSheet, confirmSheet, toast, sliderField };
})();
