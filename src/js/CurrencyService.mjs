const BASE_URL = "https://api.frankfurter.dev/v2";

// shared response handler: throws on anything that is not a 2xx
async function convertToJson(response) {
  if (!response.ok) {
    throw new Error(`Bad response (${response.status}) from ${response.url}`);
  }
  return response.json();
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
}