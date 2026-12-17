export const CHART_COLORS = [
  "#131714",
  "#a9c92e",
  "#0f9f6e",
  "#2f66d8",
  "#d9761c",
  "#7357e8",
  "#45604f",
  "#8a928a",
]

/**
 * Shared Chart.js styling so every analytics tab reads as one instrument:
 * thin lines, no chart junk, mono axis labels and a dark tooltip.
 */
export function chartOptions(type: "pie" | "bar" | "line", title?: string) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    devicePixelRatio: 2,
    plugins: {
      legend: {
        display: type === "pie",
        position: "right" as const,
        labels: {
          usePointStyle: true,
          pointStyle: "rectRounded" as const,
          boxWidth: 7,
          boxHeight: 7,
          padding: 12,
          color: "#5f675f",
          font: { size: 10, family: "var(--font-geist-sans)" },
        },
      },
      title: { display: false, text: title },
      tooltip: {
        backgroundColor: "#131714",
        titleColor: "#f4f6f2",
        bodyColor: "#c3cac1",
        cornerRadius: 4,
        padding: 10,
        displayColors: false,
      },
    },
    scales:
      type !== "pie"
        ? {
            x: {
              ticks: {
                autoSkip: true,
                maxRotation: 0,
                color: "#5f675f",
                font: { size: 10, family: "var(--font-geist-sans)" },
              },
              grid: { display: false },
              border: { display: false },
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: "#8a928a",
                font: { size: 10, family: "var(--font-geist-mono)" },
                maxTicksLimit: 5,
              },
              grid: { color: "#e7eae3", drawTicks: false },
              border: { display: false },
            },
          }
        : undefined,
  }
}

export function styleChartDataset(dataset: any, type: "pie" | "bar" | "line", color?: string) {
  if (type === "line") {
    dataset.fill = false
    dataset.borderColor = color
    dataset.pointBackgroundColor = color
    dataset.pointBorderColor = color
    dataset.borderWidth = 1.5
    dataset.pointRadius = 2.5
    dataset.pointHoverRadius = 4
    dataset.tension = 0.35
  }

  if (type === "bar") {
    dataset.borderRadius = 3
    dataset.barPercentage = 0.72
    dataset.categoryPercentage = 0.82
    dataset.borderWidth = 0
  }

  return dataset
}
