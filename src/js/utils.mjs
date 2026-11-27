// wrapper for querySelector
export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

// format a number as currency using the browser's own locale rules
export function formatCurrency(amount, currencyCode) {
  return new Intl.NumberFormat(navigator.language, {
    style: "currency",
    currency: currencyCode,
  }).format(amount);
}

// fill a <select> with options from a { code: name } object
export function fillCurrencySelect(selectElement, currencies, selectedCode) {
  const options = Object.entries(currencies)
    .map(([code, name]) =>
      `<option value="${code}"${code === selectedCode ? " selected" : ""}>${code} — ${name}</option>`
    )
    .join("");
  selectElement.innerHTML = options;
}