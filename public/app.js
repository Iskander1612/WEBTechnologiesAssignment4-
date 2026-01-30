const fieldSelect = document.getElementById("fieldSelect");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");
const messageEl = document.getElementById("message");

const metricEls = {
  avg: document.getElementById("avg"),
  min: document.getElementById("min"),
  max: document.getElementById("max"),
  stdDev: document.getElementById("stdDev"),
  count: document.getElementById("count")
};

let chart;

function setMessage(text, type = "") {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`.trim();
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString();
}

function updateMetrics(metrics) {
  if (!metrics) {
    Object.values(metricEls).forEach((el) => {
      el.textContent = "-";
    });
    return;
  }

  metricEls.avg.textContent = metrics.avg ?? "-";
  metricEls.min.textContent = metrics.min ?? "-";
  metricEls.max.textContent = metrics.max ?? "-";
  metricEls.stdDev.textContent = metrics.stdDev ?? "-";
  metricEls.count.textContent = metrics.count ?? "-";
}

function buildQuery() {
  const params = new URLSearchParams();
  const field = fieldSelect.value;
  if (field) params.set("field", field);
  if (startDateInput.value) params.set("start_date", startDateInput.value);
  if (endDateInput.value) params.set("end_date", endDateInput.value);
  return params.toString();
}

async function loadFields() {
  const response = await fetch("/api/fields");
  const data = await response.json();
  fieldSelect.innerHTML = "";

  data.fields.forEach((field) => {
    const option = document.createElement("option");
    option.value = field;
    option.textContent = field;
    fieldSelect.appendChild(option);
  });
}

async function loadMeasurements() {
  const query = buildQuery();
  const response = await fetch(`/api/measurements?${query}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to load measurements.");
  }

  return data;
}

async function loadMetrics() {
  const query = buildQuery();
  const response = await fetch(`/api/measurements/metrics?${query}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to load metrics.");
  }

  return data;
}

function renderChart(labels, values) {
  const ctx = document.getElementById("chart");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: fieldSelect.value,
          data: values,
          borderColor: "#3a7bd5",
          backgroundColor: "rgba(58, 123, 213, 0.2)",
          pointRadius: 2,
          tension: 0.2,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: true }
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 8 }
        }
      }
    }
  });
}

async function handleSubmit(event) {
  event.preventDefault();
  setMessage("Loading data...");

  try {
    const [measurements, metrics] = await Promise.all([
      loadMeasurements(),
      loadMetrics()
    ]);

    const labels = measurements.map((entry) => formatDate(entry.timestamp));
    const values = measurements.map((entry) => entry[fieldSelect.value]);

    renderChart(labels, values);
    updateMetrics(metrics);
    setMessage(`Loaded ${measurements.length} records.`, "success");
  } catch (error) {
    updateMetrics(null);
    setMessage(error.message, "error");
  }
}

document.getElementById("controls").addEventListener("submit", handleSubmit);

loadFields()
  .then(() => handleSubmit(new Event("submit")))
  .catch(() => {
    setMessage("Failed to load available fields.", "error");
  });
