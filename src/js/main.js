import CurrencyService from "./CurrencyService.mjs";
import TrendChart from "./TrendChart.mjs";
import { analyzeSeries, getVerdict } from "./Converter.mjs";
import { qs, formatCurrency, fillCurrencySelect } from "./utils.mjs";

const service = new CurrencyService();

const form = qs("#converter-form");
const fromSelect = qs("#from");
const toSelect = qs("#to");
const resultElement = qs("#result");
const statusElement = qs("#status");
const trendSection = qs("#trend");
const verdictElement = qs("#verdict");

const chart = new TrendChart(qs("#chart"));

// a shape cue alongside the color, so meaning never depends on color alone
const VERDICT_ICONS = {
  good: "↓",
  bad: "↑",
  neutral: "→",
};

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

// fetch the last 30 days, work out where today sits, and draw the chart
async function renderTrend(from, to) {
  try {
    const series = await service.getTimeSeries(from, to, 30);

    if (series.length < 2) {
      trendSection.hidden = true;
      return;
    }

    const analysis = analyzeSeries(series);
    const verdict = getVerdict(analysis);

    verdictElement.className = `verdict verdict--${verdict.tone}`;
    verdictElement.innerHTML = `
      <span class="verdict__icon" aria-hidden="true">${VERDICT_ICONS[verdict.tone]}</span>
      <span class="verdict__label">${verdict.label}</span>
      <span class="verdict__detail">${verdict.detail}</span>
    `;

    chart.render(series, analysis, to);
    trendSection.hidden = false;
  } catch (error) {
    // the conversion already succeeded, so a missing chart is not fatal
    trendSection.hidden = true;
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
  trendSection.hidden = true;

  try {
    const rateData = await service.getLatestRate(from, to);
    const converted = amount * rateData.rate;

    resultElement.textContent = formatCurrency(converted, to);
    setStatus(`1 ${from} = ${rateData.rate} ${to} · rate from ${rateData.date}`);

    await renderTrend(from, to);
  } catch (error) {
    setStatus("Could not fetch the rate. Check your connection and try again.", true);
    console.error(error);
  }
}

form.addEventListener("submit", handleConvert);

init();