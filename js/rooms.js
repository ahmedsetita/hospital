let roomsData = [];

document.addEventListener("DOMContentLoaded", () => {
  fetchRooms();
  document.getElementById("addRoomBtn").addEventListener("click", () => openRoomModal());
  document.getElementById("closeRoomModal").addEventListener("click", closeRoomModal);
  document.getElementById("cancelRoomBtn").addEventListener("click", closeRoomModal);
  document.getElementById("roomForm").addEventListener("submit", submitRoomForm);
});

async function fetchRooms() {
  setLoading("roomsTableWrapper");
  try {
    roomsData = await apiGet("/rooms");
    renderRooms(roomsData);
  } catch (err) {
    alert("Failed to load rooms.");
    console.error(err);
  }
}

function renderRooms(list) {
  if (!Array.isArray(list) || list.length === 0) {
    document.getElementById("roomsTableWrapper").innerHTML = "<div class='text-muted'>No rooms found.</div>";
    return;
  }

  const badge = (status) =>
    status === "Available"
      ? `<span class="badge badge-available px-3 py-2 rounded-pill">Available</span>`
      : `<span class="badge badge-occupied px-3 py-2 rounded-pill">Occupied</span>`;

  const rows = list
    .map(
      (r) => `
      <tr>
        <td>${r.id}</td>
        <td>${r.roomNumber}</td>
        <td>${r.type}</td>
        <td>${badge(r.status)}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-2" onclick="openRoomModal(${r.id})">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteRoom(${r.id})">Delete</button>
        </td>
      </tr>`
    )
    .join("");

  document.getElementById("roomsTableWrapper").innerHTML = `
    <div class="table-responsive">
      <table class="table align-middle">
        <thead>
          <tr>
            <th>ID</th>
            <th>Room Number</th>
            <th>Type</th>
            <th>Status</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function openRoomModal(id) {
  const modal = document.getElementById("roomModal");
  modal.classList.remove("d-none");
  if (id) {
    const room = roomsData.find((r) => r.id === id);
    if (!room) return;
    document.getElementById("roomModalTitle").textContent = "Edit Room";
    document.getElementById("roomId").value = room.id;
    document.getElementById("roomNumber").value = room.roomNumber || "";
    document.getElementById("roomType").value = room.type || "";
    document.getElementById("roomStatus").value = room.status || "Available";
  } else {
    document.getElementById("roomModalTitle").textContent = "Add Room";
    document.getElementById("roomForm").reset();
    document.getElementById("roomId").value = "";
  }
}

function closeRoomModal() {
  document.getElementById("roomModal").classList.add("d-none");
}

async function submitRoomForm(event) {
  event.preventDefault();
  const id = document.getElementById("roomId").value;
  const payload = {
    roomNumber: document.getElementById("roomNumber").value.trim(),
    type: document.getElementById("roomType").value.trim(),
    status: document.getElementById("roomStatus").value,
  };

  try {
    if (id) {
      await apiSend(`/rooms/${id}`, "PUT", payload);
    } else {
      await apiSend("/rooms", "POST", payload);
    }
    closeRoomModal();
    fetchRooms();
  } catch (err) {
    alert("Failed to save room.");
    console.error(err);
  }
}

async function deleteRoom(id) {
  if (!confirm("Are you sure you want to delete this room?")) return;
  try {
    await apiSend(`/rooms/${id}`, "DELETE");
    fetchRooms();
  } catch (err) {
    alert("Failed to delete room.");
    console.error(err);
  }
}

