// Pure calculation logic. No DOM access and no network calls, so this
// module can be reasoned about and tested on its own.

// summarize a time series: average, current value, extremes, and how far
// today sits from the average
export function analyzeSeries(series) {
  const rates = series.map((entry) => entry.rate);

  const sum = rates.reduce((total, rate) => total + rate, 0);
  const average = sum / rates.length;
  const current = rates[rates.length - 1];

  return {
    average,
    current,
    min: Math.min(...rates),
    max: Math.max(...rates),
    days: rates.length,
    // positive means today's rate is above the period average
    percentFromAverage: ((current - average) / average) * 100,
  };
}

// turn the analysis into a verdict for someone BUYING in the quote currency.
// a lower rate means they pay less of their own money, so below average is good.
export function getVerdict(analysis) {
  const difference = analysis.percentFromAverage;

  if (Math.abs(difference) < 0.5) {
    return {
      tone: "neutral",
      label: "About average",
      detail: "Today's rate is close to the 30-day average.",
    };
  }

  if (difference < 0) {
    return {
      tone: "good",
      label: "Better than average",
      detail: `Today's rate is ${Math.abs(difference).toFixed(1)}% below the 30-day average.`,
    };
  }

  return {
    tone: "bad",
    label: "Worse than average",
    detail: `Today's rate is ${difference.toFixed(1)}% above the 30-day average.`,
  };
}