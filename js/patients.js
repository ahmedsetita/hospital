let patientsData = [];
let doctorsForSelect = [];

document.addEventListener("DOMContentLoaded", () => {
  fetchPatients();
  loadDoctorsOptions();
  document.getElementById("addPatientBtn").addEventListener("click", () => openPatientModal());
  document.getElementById("closePatientModal").addEventListener("click", closePatientModal);
  document.getElementById("cancelPatientBtn").addEventListener("click", closePatientModal);
  document.getElementById("patientForm").addEventListener("submit", submitPatientForm);
  document.getElementById("searchPatient").addEventListener("input", filterPatients);
});

async function fetchPatients() {
  setLoading("patientsTableWrapper");
  try {
    patientsData = await apiGet("/patients");
    renderPatients(patientsData);
  } catch (err) {
    alert("Failed to load patients.");
    console.error(err);
  }
}

async function loadDoctorsOptions() {
  try {
    doctorsForSelect = await apiGet("/doctors");
    const select = document.getElementById("patientDoctor");
    select.innerHTML = doctorsForSelect
      .map((d) => `<option value="${d.id}">${d.name}</option>`)
      .join("");
  } catch (err) {
    alert("Failed to load doctors for select.");
    console.error(err);
  }
}

function renderPatients(list) {
  if (!Array.isArray(list) || list.length === 0) {
    document.getElementById("patientsTableWrapper").innerHTML = "<div class='text-muted'>No patients found.</div>";
    return;
  }

  const rows = list
    .map(
      (p) => `
      <tr>
        <td>${p.id}</td>
        <td>${p.name}</td>
        <td>${p.age}</td>
        <td>${p.diagnosis}</td>
        <td>${p.doctorId}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-2" onclick="openPatientModal(${p.id})">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deletePatient(${p.id})">Delete</button>
        </td>
      </tr>`
    )
    .join("");

  document.getElementById("patientsTableWrapper").innerHTML = `
    <div class="table-responsive">
      <table class="table align-middle">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Diagnosis</th>
            <th>DoctorId</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function filterPatients() {
  const term = document.getElementById("searchPatient").value.toLowerCase();
  const filtered = patientsData.filter(
    (p) => p.name.toLowerCase().includes(term) || p.diagnosis.toLowerCase().includes(term)
  );
  renderPatients(filtered);
}

function openPatientModal(id) {
  const modal = document.getElementById("patientModal");
  modal.classList.remove("d-none");
  if (id) {
    const patient = patientsData.find((p) => p.id === id);
    if (!patient) return;
    document.getElementById("patientModalTitle").textContent = "Edit Patient";
    document.getElementById("patientId").value = patient.id;
    document.getElementById("patientName").value = patient.name || "";
    document.getElementById("patientAge").value = patient.age || "";
    document.getElementById("patientDiagnosis").value = patient.diagnosis || "";
    document.getElementById("patientDoctor").value = patient.doctorId || "";
  } else {
    document.getElementById("patientModalTitle").textContent = "Add Patient";
    document.getElementById("patientForm").reset();
    document.getElementById("patientId").value = "";
  }
}

function closePatientModal() {
  document.getElementById("patientModal").classList.add("d-none");
}

async function submitPatientForm(event) {
  event.preventDefault();
  const id = document.getElementById("patientId").value;
  const payload = {
    name: document.getElementById("patientName").value.trim(),
    age: Number(document.getElementById("patientAge").value),
    diagnosis: document.getElementById("patientDiagnosis").value.trim(),
    doctorId: document.getElementById("patientDoctor").value,
  };

  try {
    if (id) {
      await apiSend(`/patients/${id}`, "PUT", payload);
    } else {
      await apiSend("/patients", "POST", payload);
    }
    closePatientModal();
    fetchPatients();
  } catch (err) {
    alert("Failed to save patient.");
    console.error(err);
  }
}

async function deletePatient(id) {
  if (!confirm("Are you sure you want to delete this patient?")) return;
  try {
    await apiSend(`/patients/${id}`, "DELETE");
    fetchPatients();
  } catch (err) {
    alert("Failed to delete patient.");
    console.error(err);
  }
}

