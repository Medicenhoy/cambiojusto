// wrapper for querySelector
export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

// format a number as currency using the browser's own locale rules.
// not every code the API returns is a valid ISO 4217 currency, so fall
// back to a plain number plus the code rather than letting Intl throw.
export function formatCurrency(amount, currencyCode) {
  try {
    return new Intl.NumberFormat(navigator.language, {
      style: "currency",
      currency: currencyCode,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currencyCode}`;
  }
}

// fill a <select> from the v2 currencies array, keeping real currencies
// only and sorting them by name for easier scanning
export function fillCurrencySelect(selectElement, currencies, selectedCode) {
  const options = currencies
    .filter((item) => item.type === "currency")
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => {
      const selected = item.iso_code === selectedCode ? " selected" : "";
      return `<option value="${item.iso_code}"${selected}>${item.iso_code} — ${item.name}</option>`;
    })
    .join("");

  selectElement.innerHTML = options;
}