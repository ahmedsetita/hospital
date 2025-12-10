const BASE_URL = "https://hospital-backend-1-hvse.onrender.com";

async function apiGet(path) {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json();
}

async function apiSend(path, method, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${path} failed: ${res.status}`);
  return res.json();
}

function setLoading(elementId, text = "Loading...") {
  const el = document.getElementById(elementId);
  if (el) el.innerHTML = `<div class="text-muted">${text}</div>`;
}

