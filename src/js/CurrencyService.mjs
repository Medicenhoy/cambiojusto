const BASE_URL = "https://api.frankfurter.dev/v1";

// shared response handler: throws on anything that is not a 2xx
async function convertToJson(response) {
  if (!response.ok) {
    throw new Error(`Bad response (${response.status}) from ${response.url}`);
  }
  return response.json();
}

export default class CurrencyService {
  // returns an object of currency codes mapped to their full names
  // e.g. { "USD": "United States Dollar", "BRL": "Brazilian Real", ... }
  async getCurrencies() {
    const response = await fetch(`${BASE_URL}/currencies`);
    return convertToJson(response);
  }

  // returns the rate as a single number, e.g. 5.32
  async getLatestRate(from, to) {
    const response = await fetch(`${BASE_URL}/latest?base=${from}&symbols=${to}`);
    const data = await convertToJson(response);
    return data.rates[to];
  }
}