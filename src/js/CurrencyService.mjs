const BASE_URL = "https://api.frankfurter.dev/v2";

// shared response handler: throws on anything that is not a 2xx
async function convertToJson(response) {
  if (!response.ok) {
    throw new Error(`Bad response (${response.status}) from ${response.url}`);
  }
  return response.json();
}

// format a Date as YYYY-MM-DD, which is what the API expects
function toApiDate(date) {
  return date.toISOString().slice(0, 10);
}

export default class CurrencyService {
  // returns an array of currency objects, each with seven attributes:
  // { iso_code, iso_numeric, name, symbol, type, start_date, end_date }
  // note: the list includes crypto assets, filtered out at render time
  async getCurrencies() {
    const response = await fetch(`${BASE_URL}/currencies`);
    return convertToJson(response);
  }

  // returns { date, base, quote, rate } for a single pair
  async getLatestRate(from, to) {
    const path = `${from.toLowerCase()}/${to.toLowerCase()}`;
    const response = await fetch(`${BASE_URL}/rate/${path}`);
    return convertToJson(response);
  }

  // returns an array of { date, base, quote, rate }, one entry per day,
  // covering the requested number of days up to today
  async getTimeSeries(from, to, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const query = `base=${from}&quotes=${to}&from=${toApiDate(startDate)}`;
    const response = await fetch(`${BASE_URL}/rates?${query}`);
    return convertToJson(response);
  }
}