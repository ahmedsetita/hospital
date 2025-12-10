let doctorsData = [];

document.addEventListener("DOMContentLoaded", () => {
  fetchDoctors();
  document.getElementById("addDoctorBtn").addEventListener("click", () => openDoctorModal());
  document.getElementById("closeDoctorModal").addEventListener("click", closeDoctorModal);
  document.getElementById("cancelDoctorBtn").addEventListener("click", closeDoctorModal);
  document.getElementById("doctorForm").addEventListener("submit", submitDoctorForm);
  document.getElementById("searchDoctor").addEventListener("input", filterDoctors);
});

async function fetchDoctors() {
  setLoading("doctorsTableWrapper");
  try {
    doctorsData = await apiGet("/doctors");
    renderDoctors(doctorsData);
  } catch (err) {
    alert("Failed to load doctors.");
    console.error(err);
  }
}

function renderDoctors(list) {
  if (!Array.isArray(list) || list.length === 0) {
    document.getElementById("doctorsTableWrapper").innerHTML = "<div class='text-muted'>No doctors found.</div>";
    return;
  }

  const rows = list
    .map(
      (d) => `
      <tr>
        <td>${d.id}</td>
        <td>${d.name}</td>
        <td>${d.specialty}</td>
        <td>${d.phone}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-2" onclick="openDoctorModal(${d.id})">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteDoctor(${d.id})">Delete</button>
        </td>
      </tr>`
    )
    .join("");

  document.getElementById("doctorsTableWrapper").innerHTML = `
    <div class="table-responsive">
      <table class="table align-middle">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Specialty</th>
            <th>Phone</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function filterDoctors() {
  const term = document.getElementById("searchDoctor").value.toLowerCase();
  const filtered = doctorsData.filter(
    (d) => d.name.toLowerCase().includes(term) || d.specialty.toLowerCase().includes(term)
  );
  renderDoctors(filtered);
}

function openDoctorModal(id) {
  const modal = document.getElementById("doctorModal");
  modal.classList.remove("d-none");
  if (id) {
    const doctor = doctorsData.find((d) => d.id === id);
    if (!doctor) return;
    document.getElementById("doctorModalTitle").textContent = "Edit Doctor";
    document.getElementById("doctorId").value = doctor.id;
    document.getElementById("doctorName").value = doctor.name || "";
    document.getElementById("doctorSpecialty").value = doctor.specialty || "";
    document.getElementById("doctorPhone").value = doctor.phone || "";
  } else {
    document.getElementById("doctorModalTitle").textContent = "Add Doctor";
    document.getElementById("doctorForm").reset();
    document.getElementById("doctorId").value = "";
  }
}

function closeDoctorModal() {
  document.getElementById("doctorModal").classList.add("d-none");
}

async function submitDoctorForm(event) {
  event.preventDefault();
  const id = document.getElementById("doctorId").value;
  const payload = {
    name: document.getElementById("doctorName").value.trim(),
    specialty: document.getElementById("doctorSpecialty").value.trim(),
    phone: document.getElementById("doctorPhone").value.trim(),
  };

  try {
    if (id) {
      await apiSend(`/doctors/${id}`, "PUT", payload);
    } else {
      await apiSend("/doctors", "POST", payload);
    }
    closeDoctorModal();
    fetchDoctors();
  } catch (err) {
    alert("Failed to save doctor.");
    console.error(err);
  }
}

async function deleteDoctor(id) {
  if (!confirm("Are you sure you want to delete this doctor?")) return;
  try {
    await apiSend(`/doctors/${id}`, "DELETE");
    fetchDoctors();
  } catch (err) {
    alert("Failed to delete doctor.");
    console.error(err);
  }
}

