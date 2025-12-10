document.addEventListener("DOMContentLoaded", () => {
  loadStats();
  renderMockChart();
});

async function loadStats() {
  try {
    const data = await apiGet("/dashboard/stats");
    document.getElementById("stat-doctors").textContent = data.totalDoctors ?? 0;
    document.getElementById("stat-patients").textContent = data.totalPatients ?? 0;
    document.getElementById("stat-rooms").textContent = data.availableRooms ?? 0;
  } catch (err) {
    alert("Failed to load stats.");
    console.error(err);
  }
}

function renderMockChart() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const values = [32, 28, 45, 40, 52, 58, 61, 55, 48, 50, 46, 60];
  const container = document.getElementById("patients-chart");
  container.innerHTML = "";

  values.forEach((v, idx) => {
    const col = document.createElement("div");
    col.className = "chart-col";

    const bar = document.createElement("div");
    bar.className = "chart-bar";
    bar.style.height = `${(v / Math.max(...values)) * 100}%`;
    bar.innerHTML = `<span>${v}</span>`;

    const label = document.createElement("div");
    label.className = "chart-label";
    label.textContent = months[idx];

    col.appendChild(bar);
    col.appendChild(label);
    container.appendChild(col);
  });
}

