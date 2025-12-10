let appointmentsData = [];
let doctorsOptions = [];
let patientsOptions = [];

document.addEventListener("DOMContentLoaded", () => {
  fetchAppointments();
  loadLookupData();
  document.getElementById("addAppointmentBtn").addEventListener("click", () => openAppointmentModal());
  document.getElementById("closeAppointmentModal").addEventListener("click", closeAppointmentModal);
  document.getElementById("cancelAppointmentBtn").addEventListener("click", closeAppointmentModal);
  document.getElementById("appointmentForm").addEventListener("submit", submitAppointmentForm);
});

async function loadLookupData() {
  try {
    [patientsOptions, doctorsOptions] = await Promise.all([apiGet("/patients"), apiGet("/doctors")]);
    const patientSelect = document.getElementById("appointmentPatient");
    const doctorSelect = document.getElementById("appointmentDoctor");
    patientSelect.innerHTML = patientsOptions.map((p) => `<option value="${p.id}">${p.name}</option>`).join("");
    doctorSelect.innerHTML = doctorsOptions.map((d) => `<option value="${d.id}">${d.name}</option>`).join("");
  } catch (err) {
    alert("Failed to load doctors or patients.");
    console.error(err);
  }
}

async function fetchAppointments() {
  setLoading("appointmentsTableWrapper");
  try {
    appointmentsData = await apiGet("/appointments");
    renderAppointments(appointmentsData);
  } catch (err) {
    alert("Failed to load appointments.");
    console.error(err);
  }
}

function renderAppointments(list) {
  if (!Array.isArray(list) || list.length === 0) {
    document.getElementById("appointmentsTableWrapper").innerHTML = "<div class='text-muted'>No appointments found.</div>";
    return;
  }

  const rows = list
    .map(
      (a) => `
      <tr>
        <td>${a.id}</td>
        <td>${a.patientId}</td>
        <td>${a.doctorId}</td>
        <td>${a.date}</td>
        <td>${a.time}</td>
        <td>${a.status}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-2" onclick="openAppointmentModal(${a.id})">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteAppointment(${a.id})">Delete</button>
        </td>
      </tr>`
    )
    .join("");

  document.getElementById("appointmentsTableWrapper").innerHTML = `
    <div class="table-responsive">
      <table class="table align-middle">
        <thead>
          <tr>
            <th>ID</th>
            <th>PatientId</th>
            <th>DoctorId</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function openAppointmentModal(id) {
  const modal = document.getElementById("appointmentModal");
  modal.classList.remove("d-none");
  if (id) {
    const appointment = appointmentsData.find((a) => a.id === id);
    if (!appointment) return;
    document.getElementById("appointmentModalTitle").textContent = "Edit Appointment";
    document.getElementById("appointmentId").value = appointment.id;
    document.getElementById("appointmentPatient").value = appointment.patientId || "";
    document.getElementById("appointmentDoctor").value = appointment.doctorId || "";
    document.getElementById("appointmentDate").value = appointment.date || "";
    document.getElementById("appointmentTime").value = appointment.time || "";
    document.getElementById("appointmentStatus").value = appointment.status || "Scheduled";
  } else {
    document.getElementById("appointmentModalTitle").textContent = "Add Appointment";
    document.getElementById("appointmentForm").reset();
    document.getElementById("appointmentId").value = "";
  }
}

function closeAppointmentModal() {
  document.getElementById("appointmentModal").classList.add("d-none");
}

async function submitAppointmentForm(event) {
  event.preventDefault();
  const id = document.getElementById("appointmentId").value;
  const payload = {
    patientId: document.getElementById("appointmentPatient").value,
    doctorId: document.getElementById("appointmentDoctor").value,
    date: document.getElementById("appointmentDate").value,
    time: document.getElementById("appointmentTime").value,
    status: document.getElementById("appointmentStatus").value,
  };

  try {
    if (id) {
      await apiSend(`/appointments/${id}`, "PUT", payload);
    } else {
      await apiSend("/appointments", "POST", payload);
    }
    closeAppointmentModal();
    fetchAppointments();
  } catch (err) {
    alert("Failed to save appointment.");
    console.error(err);
  }
}

async function deleteAppointment(id) {
  if (!confirm("Are you sure you want to delete this appointment?")) return;
  try {
    await apiSend(`/appointments/${id}`, "DELETE");
    fetchAppointments();
  } catch (err) {
    alert("Failed to delete appointment.");
    console.error(err);
  }
}

