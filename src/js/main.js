import CurrencyService from "./CurrencyService.mjs";
import { qs, formatCurrency, fillCurrencySelect } from "./utils.mjs";

const service = new CurrencyService();

const form = qs("#converter-form");
const fromSelect = qs("#from");
const toSelect = qs("#to");
const resultElement = qs("#result");
const statusElement = qs("#status");

function setStatus(message, isError = false) {
  statusElement.textContent = message;
  statusElement.classList.toggle("status--error", isError);
}

// populate both dropdowns on page load
async function init() {
  setStatus("Loading currencies…");

  try {
    const currencies = await service.getCurrencies();
    fillCurrencySelect(fromSelect, currencies, "USD");
    fillCurrencySelect(toSelect, currencies, "BRL");
    setStatus("");
  } catch (error) {
    setStatus("Could not load the currency list. Please try again later.", true);
    console.error(error);
  }
}

async function handleConvert(event) {
  event.preventDefault();

  const amount = Number(qs("#amount").value);
  const from = fromSelect.value;
  const to = toSelect.value;

  if (from === to) {
    setStatus("Pick two different currencies.", true);
    return;
  }

  setStatus("Converting…");
  resultElement.textContent = "";

  try {
    const rateData = await service.getLatestRate(from, to);
    const converted = amount * rateData.rate;

    resultElement.textContent = formatCurrency(converted, to);
    setStatus(`1 ${from} = ${rateData.rate} ${to} · rate from ${rateData.date}`);
  } catch (error) {
    setStatus("Could not fetch the rate. Check your connection and try again.", true);
    console.error(error);
  }
}

form.addEventListener("submit", handleConvert);

init();