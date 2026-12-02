// Draws a line chart as SVG, by hand. No charting library, per the
// project requirements: the values are scaled to the viewport and the
// polyline points are generated from the data.

const WIDTH = 600;
const HEIGHT = 220;
const PADDING = { top: 20, right: 16, bottom: 28, left: 62 };

const PLOT_WIDTH = WIDTH - PADDING.left - PADDING.right;
const PLOT_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom;

// axis labels grow leftwards from their anchor, so long numbers would
// overflow the viewBox. Scale the precision to the magnitude instead.
function formatTick(value) {
  if (value >= 1000) return value.toFixed(0);
  if (value >= 100) return value.toFixed(1);
  if (value >= 10) return value.toFixed(2);
  return value.toFixed(4);
}

export default class TrendChart {
  constructor(element) {
    this.element = element;
  }

  // map a value from the data range onto the vertical plot area.
  // the range is padded by 5% so the line never touches the edges.
  scaleY(value, min, max) {
    const span = max - min || 1;
    const paddedMin = min - span * 0.05;
    const paddedMax = max + span * 0.05;
    const ratio = (value - paddedMin) / (paddedMax - paddedMin);

    return PADDING.top + (1 - ratio) * PLOT_HEIGHT;
  }

  // evenly space the points across the horizontal plot area
  scaleX(index, total) {
    const step = total > 1 ? PLOT_WIDTH / (total - 1) : 0;
    return PADDING.left + index * step;
  }

  render(series, analysis, quoteCode) {
    const points = series
      .map((entry, index) => {
        const x = this.scaleX(index, series.length);
        const y = this.scaleY(entry.rate, analysis.min, analysis.max);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    const averageY = this.scaleY(analysis.average, analysis.min, analysis.max);
    const lastPoint = points.split(" ").pop().split(",");

    const firstDate = series[0].date;
    const lastDate = series[series.length - 1].date;

    this.element.innerHTML = `
      <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" class="chart" role="img"
        aria-label="Line chart of the ${quoteCode} rate over the last ${analysis.days} days,
        ranging from ${formatTick(analysis.min)} to ${formatTick(analysis.max)}.">

        <line class="chart__average" x1="${PADDING.left}" y1="${averageY.toFixed(1)}"
          x2="${WIDTH - PADDING.right}" y2="${averageY.toFixed(1)}" />

        <polyline class="chart__line" points="${points}" />

        <circle class="chart__marker" cx="${lastPoint[0]}" cy="${lastPoint[1]}" r="4" />

        <text class="chart__label" x="${PADDING.left - 8}"
          y="${this.scaleY(analysis.max, analysis.min, analysis.max).toFixed(1)}"
          text-anchor="end" dominant-baseline="middle">${formatTick(analysis.max)}</text>

        <text class="chart__label" x="${PADDING.left - 8}"
          y="${this.scaleY(analysis.min, analysis.min, analysis.max).toFixed(1)}"
          text-anchor="end" dominant-baseline="middle">${formatTick(analysis.min)}</text>

        <text class="chart__label chart__label--avg" x="${WIDTH - PADDING.right}"
          y="${(averageY - 6).toFixed(1)}" text-anchor="end">avg ${formatTick(analysis.average)}</text>

        <text class="chart__label" x="${PADDING.left}" y="${HEIGHT - 8}">${firstDate}</text>

        <text class="chart__label" x="${WIDTH - PADDING.right}" y="${HEIGHT - 8}"
          text-anchor="end">${lastDate}</text>
      </svg>
    `;
  }
}