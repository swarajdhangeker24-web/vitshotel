const storageKey = "staydesk-launch-state-v1";

const defaultState = {
  settings: {
    propertyName: "VITS Hotels Lonavala",
    reservationEmail: "reservations@vitshotels.com",
    reservationPhone: "+91 98765 43210",
    propertyAddress: "Lonavala, Maharashtra",
    checkInTime: "14:00",
    checkOutTime: "11:00",
    taxPercent: 12,
    slaMinutes: 20,
    autoEmail: true,
    frontOfficeAlerts: true,
    emailFooter: "Warm regards,\nReservations Team\nVITS Hotels",
  },
  rooms: [
    { type: "Deluxe", total: 42, available: 12, baseRate: 4500 },
    { type: "Executive", total: 28, available: 8, baseRate: 6200 },
    { type: "Suite", total: 10, available: 4, baseRate: 9800 },
    { type: "Family Room", total: 14, available: 6, baseRate: 7600 },
  ],
  reservations: [
    {
      id: "SD-1001",
      guest: "Amit Patil",
      email: "amit.patil@example.com",
      phone: "+91 98222 10001",
      channel: "Phone",
      roomType: "Deluxe",
      checkIn: "2026-06-02",
      checkOut: "2026-06-04",
      guests: 2,
      rate: 4500,
      payment: "Advance paid",
      sourceRef: "Call 10:20 AM",
      status: "Confirmed",
      emailSent: true,
      notes: "Late arrival around 9 PM",
      createdAt: "2026-06-02T08:30:00.000Z",
    },
    {
      id: "SD-1002",
      guest: "Neha Kapoor",
      email: "neha.kapoor@example.com",
      phone: "+91 98222 10002",
      channel: "Online Travel Agent",
      roomType: "Suite",
      checkIn: "2026-06-03",
      checkOut: "2026-06-05",
      guests: 3,
      rate: 9800,
      payment: "Pending verification",
      sourceRef: "OTA-88291",
      status: "Pending",
      emailSent: false,
      notes: "Payment verification required",
      createdAt: "2026-06-02T09:00:00.000Z",
    },
    {
      id: "SD-1003",
      guest: "Raj Mehta",
      email: "raj.mehta@example.com",
      phone: "+91 98222 10003",
      channel: "Email",
      roomType: "Executive",
      checkIn: "2026-06-02",
      checkOut: "2026-06-03",
      guests: 1,
      rate: 6200,
      payment: "Pay at hotel",
      sourceRef: "Email enquiry",
      status: "Confirmed",
      emailSent: false,
      notes: "Airport pickup requested",
      createdAt: "2026-06-02T09:20:00.000Z",
    },
  ],
  tasks: {
    channels: false,
    availability: false,
    payments: true,
    handoff: false,
    report: false,
  },
  activity: [
    "Workspace launched for VITS Hotels Lonavala",
    "Sample reservation data loaded",
  ],
};

let state = loadState();

const elements = {
  reservationRows: document.querySelector("#reservationRows"),
  reservationSearch: document.querySelector("#reservationSearch"),
  handoffList: document.querySelector("#handoffList"),
  roomGrid: document.querySelector("#roomGrid"),
  toast: document.querySelector("#toast"),
  bookingCount: document.querySelector("#bookingCount"),
  confirmedCount: document.querySelector("#confirmedCount"),
  availableRooms: document.querySelector("#availableRooms"),
  roomSummary: document.querySelector("#roomSummary"),
  pendingEmailCount: document.querySelector("#pendingEmailCount"),
  revenueValue: document.querySelector("#revenueValue"),
  occupancyValue: document.querySelector("#occupancyValue"),
  occupancyMeter: document.querySelector("#occupancyMeter"),
  bookingForm: document.querySelector("#bookingForm"),
  settingsForm: document.querySelector("#settingsForm"),
  emailTemplate: document.querySelector("#emailTemplate"),
  emailReservation: document.querySelector("#emailReservation"),
  emailBody: document.querySelector("#emailBody"),
  activityList: document.querySelector("#activityList"),
  propertyNameSide: document.querySelector("#propertyNameSide"),
  propertyEmailSide: document.querySelector("#propertyEmailSide"),
  roomTypeSelect: document.querySelector("#roomTypeSelect"),
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return structuredClone(defaultState);
    return {
      ...structuredClone(defaultState),
      ...saved,
      settings: { ...defaultState.settings, ...saved.settings },
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => elements.toast.classList.remove("show"), 2400);
}

function addActivity(message) {
  state.activity.unshift(`${new Date().toLocaleString("en-IN")} - ${message}`);
  state.activity = state.activity.slice(0, 18);
  saveState();
  renderActivity();
}

function money(amount) {
  return `Rs ${Math.round(amount).toLocaleString("en-IN")}`;
}

function nights(reservation) {
  const start = new Date(`${reservation.checkIn}T00:00:00`);
  const end = new Date(`${reservation.checkOut}T00:00:00`);
  return Math.max(1, Math.round((end - start) / 86400000));
}

function totalAmount(reservation) {
  const subtotal = nights(reservation) * Number(reservation.rate || 0);
  return subtotal + subtotal * (Number(state.settings.taxPercent || 0) / 100);
}

function formatStay(reservation) {
  const options = { month: "short", day: "numeric" };
  const checkIn = new Date(`${reservation.checkIn}T00:00:00`).toLocaleDateString("en-IN", options);
  const checkOut = new Date(`${reservation.checkOut}T00:00:00`).toLocaleDateString("en-IN", options);
  return `${checkIn} - ${checkOut}`;
}

function nextReservationId() {
  const maxId = state.reservations.reduce((max, reservation) => {
    const number = Number(String(reservation.id).replace("SD-", ""));
    return Number.isFinite(number) ? Math.max(max, number) : max;
  }, 1000);
  return `SD-${maxId + 1}`;
}

function getVisibleReservations() {
  const query = elements.reservationSearch.value.trim().toLowerCase();
  return state.reservations.filter((reservation) =>
    [
      reservation.id,
      reservation.guest,
      reservation.email,
      reservation.phone,
      reservation.channel,
      reservation.roomType,
      reservation.status,
      reservation.payment,
      reservation.notes,
    ].some((value) => String(value || "").toLowerCase().includes(query))
  );
}

function renderReservations() {
  const visible = getVisibleReservations();
  elements.reservationRows.innerHTML = visible
    .map(
      (reservation) => `
        <tr>
          <td>
            <strong>${reservation.guest}</strong>
            <small>${reservation.id} · ${reservation.channel} · ${reservation.roomType}</small>
          </td>
          <td>
            ${reservation.email}
            <small>${reservation.phone}</small>
          </td>
          <td>
            ${formatStay(reservation)}
            <small>${reservation.guests} guest(s) · ${nights(reservation)} night(s)</small>
          </td>
          <td>
            <strong>${money(totalAmount(reservation))}</strong>
            <small>${reservation.payment}</small>
          </td>
          <td>
            <span class="status ${reservation.status.toLowerCase()}">${reservation.status}</span>
            <small>${reservation.emailSent ? "Email sent" : "Email pending"}</small>
          </td>
          <td>
            <div class="action-row">
              <button class="tiny-button" data-action="email" data-id="${reservation.id}" type="button">Email</button>
              <button class="tiny-button" data-action="copy" data-id="${reservation.id}" type="button">Copy</button>
              <button class="tiny-button" data-action="confirm" data-id="${reservation.id}" type="button">Confirm</button>
              <button class="tiny-button danger" data-action="cancel" data-id="${reservation.id}" type="button">Cancel</button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");

  if (!visible.length) {
    elements.reservationRows.innerHTML = `<tr><td colspan="6">No reservations match that search.</td></tr>`;
  }
}

function renderHandoffs() {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = state.reservations
    .filter((reservation) => reservation.status !== "Cancelled")
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
    .slice(0, 6);

  elements.handoffList.innerHTML = upcoming
    .map(
      (reservation) => `
        <article class="handoff-item ${reservation.checkIn === today ? "today-arrival" : ""}">
          <strong>${reservation.guest}<span>${reservation.roomType}</span></strong>
          <span>${formatStay(reservation)} · ${reservation.phone}</span>
          <small>${reservation.notes || "No special notes"} · ${reservation.payment}</small>
        </article>
      `
    )
    .join("");
}

function renderRooms() {
  elements.roomGrid.innerHTML = state.rooms
    .map((room) => {
      const availablePercent = Math.round((room.available / room.total) * 100);
      return `
        <article class="room-card">
          <span>${room.type}</span>
          <strong>${room.available}/${room.total}</strong>
          <small>${money(room.baseRate)} base rate</small>
          <div class="room-stock" aria-hidden="true"><span style="width: ${availablePercent}%"></span></div>
          <div class="room-edit">
            <label>Total<input data-room-field="total" data-room="${room.type}" type="number" min="0" value="${room.total}" /></label>
            <label>Available<input data-room-field="available" data-room="${room.type}" type="number" min="0" value="${room.available}" /></label>
            <label>Rate<input data-room-field="baseRate" data-room="${room.type}" type="number" min="0" value="${room.baseRate}" /></label>
          </div>
        </article>
      `;
    })
    .join("");

  elements.roomTypeSelect.innerHTML = state.rooms.map((room) => `<option>${room.type}</option>`).join("");
}

function renderEmailReservationOptions() {
  elements.emailReservation.innerHTML = state.reservations
    .map((reservation) => `<option value="${reservation.id}">${reservation.id} - ${reservation.guest}</option>`)
    .join("");
}

function renderEmailPreview(selectedId = elements.emailReservation.value) {
  const reservation = state.reservations.find((item) => item.id === selectedId) || state.reservations[0];
  if (!reservation) {
    elements.emailBody.value = "Create a reservation to generate an email.";
    return;
  }
  elements.emailReservation.value = reservation.id;
  elements.emailBody.value = buildEmailBody(reservation, elements.emailTemplate.value);
}

function buildEmailBody(reservation, template) {
  const settings = state.settings;
  const base = [
    `Dear ${reservation.guest},`,
    "",
  ];

  if (template === "confirmation") {
    base.push(
      `Your reservation at ${settings.propertyName} is confirmed.`,
      "",
      `Booking ID: ${reservation.id}`,
      `Room: ${reservation.roomType}`,
      `Stay: ${formatStay(reservation)} (${nights(reservation)} night(s))`,
      `Guests: ${reservation.guests}`,
      `Estimated total: ${money(totalAmount(reservation))}`,
      `Payment status: ${reservation.payment}`,
      `Check-in: ${settings.checkInTime}`,
      `Check-out: ${settings.checkOutTime}`,
    );
  }

  if (template === "payment") {
    base.push(
      `This is a payment reminder for your booking ${reservation.id}.`,
      `Estimated total: ${money(totalAmount(reservation))}`,
      `Current payment status: ${reservation.payment}`,
      "Please contact our reservation desk to complete or verify payment.",
    );
  }

  if (template === "prearrival") {
    base.push(
      `We look forward to welcoming you to ${settings.propertyName}.`,
      `Your check-in date is ${reservation.checkIn}.`,
      `Hotel address: ${settings.propertyAddress}`,
      `Reservation desk: ${settings.reservationPhone}`,
      "Please carry a valid government ID for check-in.",
    );
  }

  if (template === "cancelled") {
    base.push(
      `Your reservation ${reservation.id} has been cancelled as requested/required.`,
      "If this was not expected, please contact our reservation desk immediately.",
    );
  }

  base.push("", settings.emailFooter);
  return base.join("\n");
}

function renderActivity() {
  elements.activityList.innerHTML = state.activity
    .map((item) => `<div class="activity-item">${item}</div>`)
    .join("");
}

function renderSettings() {
  Object.entries(state.settings).forEach(([key, value]) => {
    const field = elements.settingsForm.elements[key];
    if (!field) return;
    if (field.type === "checkbox") {
      field.checked = Boolean(value);
    } else {
      field.value = value;
    }
  });
  elements.propertyNameSide.textContent = state.settings.propertyName;
  elements.propertyEmailSide.textContent = state.settings.reservationEmail;
}

function renderMetrics() {
  const active = state.reservations.filter((reservation) => reservation.status !== "Cancelled");
  const confirmed = state.reservations.filter((reservation) => reservation.status === "Confirmed");
  const pendingEmails = active.filter((reservation) => !reservation.emailSent).length;
  const available = state.rooms.reduce((sum, room) => sum + Number(room.available), 0);
  const total = state.rooms.reduce((sum, room) => sum + Number(room.total), 0);
  const occupancy = total ? Math.round(((total - available) / total) * 100) : 0;
  const revenue = active.reduce((sum, reservation) => sum + totalAmount(reservation), 0);

  elements.bookingCount.textContent = state.reservations.length;
  elements.confirmedCount.textContent = `${confirmed.length} confirmed`;
  elements.availableRooms.textContent = available;
  elements.roomSummary.textContent = state.rooms.map((room) => `${room.available} ${room.type}`).join(", ");
  elements.pendingEmailCount.textContent = pendingEmails;
  elements.revenueValue.textContent = money(revenue);
  elements.occupancyValue.textContent = occupancy;
  elements.occupancyMeter.style.width = `${occupancy}%`;
}

function renderTasks() {
  document.querySelectorAll("#taskList input").forEach((input) => {
    input.checked = Boolean(state.tasks[input.dataset.task]);
  });
}

function renderAll(selectedEmailId) {
  renderSettings();
  renderRooms();
  renderReservations();
  renderHandoffs();
  renderEmailReservationOptions();
  renderEmailPreview(selectedEmailId);
  renderActivity();
  renderMetrics();
  renderTasks();
  if (window.lucide) window.lucide.createIcons();
}

function addReservation(data) {
  const roomType = data.get("roomType");
  const room = state.rooms.find((item) => item.type === roomType);
  if (!room || room.available < 1) {
    showToast(`No ${roomType} rooms available`);
    return;
  }

  const reservation = {
    id: nextReservationId(),
    guest: data.get("guest"),
    email: data.get("email"),
    phone: data.get("phone"),
    channel: data.get("channel"),
    roomType,
    checkIn: data.get("checkIn"),
    checkOut: data.get("checkOut"),
    guests: Number(data.get("guests")),
    rate: Number(data.get("rate")),
    payment: data.get("payment"),
    sourceRef: data.get("sourceRef"),
    status: data.get("status"),
    emailSent: false,
    notes: data.get("notes"),
    createdAt: new Date().toISOString(),
  };

  state.reservations.unshift(reservation);
  room.available -= 1;
  saveState();
  addActivity(`${reservation.id} created for ${reservation.guest}`);
  renderAll(reservation.id);

  if (state.settings.autoEmail) {
    elements.emailTemplate.value = "confirmation";
    renderEmailPreview(reservation.id);
    document.querySelector("#notifications").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  showToast("Reservation created, inventory updated, email ready");
}

function updateReservationStatus(id, status) {
  const reservation = state.reservations.find((item) => item.id === id);
  if (!reservation) return;
  if (reservation.status !== "Cancelled" && status === "Cancelled") {
    const room = state.rooms.find((item) => item.type === reservation.roomType);
    if (room) room.available = Math.min(room.total, room.available + 1);
  }
  if (reservation.status === "Cancelled" && status === "Confirmed") {
    const room = state.rooms.find((item) => item.type === reservation.roomType);
    if (room && room.available > 0) room.available -= 1;
  }
  reservation.status = status;
  saveState();
  addActivity(`${reservation.id} marked ${status}`);
  renderAll(reservation.id);
}

async function copyReservation(id) {
  const reservation = state.reservations.find((item) => item.id === id);
  if (!reservation) return;
  const text = [
    `Booking ID: ${reservation.id}`,
    `Guest: ${reservation.guest}`,
    `Contact: ${reservation.email} / ${reservation.phone}`,
    `Room: ${reservation.roomType}`,
    `Stay: ${formatStay(reservation)}`,
    `Amount: ${money(totalAmount(reservation))}`,
    `Status: ${reservation.status}`,
    `Notes: ${reservation.notes || "None"}`,
  ].join("\n");
  await navigator.clipboard.writeText(text);
  addActivity(`${reservation.id} details copied`);
  showToast("Reservation details copied");
}

function openEmailForReservation(id, template = elements.emailTemplate.value) {
  const reservation = state.reservations.find((item) => item.id === id);
  if (!reservation) return;
  elements.emailTemplate.value = template;
  renderEmailPreview(id);
  const subject = `${state.settings.propertyName} reservation ${reservation.id}`;
  const body = buildEmailBody(reservation, template);
  const href = `mailto:${encodeURIComponent(reservation.email)}?cc=${encodeURIComponent(state.settings.reservationEmail)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  reservation.emailSent = true;
  saveState();
  addActivity(`${template} email opened for ${reservation.id}`);
  renderAll(id);
  window.location.href = href;
}

function exportCsv() {
  const csv = [
    ["Booking ID", "Guest", "Email", "Phone", "Channel", "Room Type", "Check-in", "Check-out", "Guests", "Rate", "Tax %", "Total", "Payment", "Status", "Email Sent", "Notes"],
    ...state.reservations.map((reservation) => [
      reservation.id,
      reservation.guest,
      reservation.email,
      reservation.phone,
      reservation.channel,
      reservation.roomType,
      reservation.checkIn,
      reservation.checkOut,
      reservation.guests,
      reservation.rate,
      state.settings.taxPercent,
      Math.round(totalAmount(reservation)),
      reservation.payment,
      reservation.status,
      reservation.emailSent ? "Yes" : "No",
      reservation.notes,
    ]),
  ]
    .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "staydesk-reservations.csv";
  link.click();
  URL.revokeObjectURL(url);
  state.tasks.report = true;
  saveState();
  addActivity("Reservation report exported");
  renderTasks();
  showToast("Reservation report downloaded");
}

function seedBooking() {
  const guests = ["Kiran Shah", "Isha Nair", "Vikram Rao", "Maya Thomas", "Arjun Desai"];
  const index = Math.floor(Math.random() * guests.length);
  const room = state.rooms[index % state.rooms.length];
  const today = new Date();
  const checkIn = today.toISOString().slice(0, 10);
  today.setDate(today.getDate() + 2);
  const checkOut = today.toISOString().slice(0, 10);
  const data = new FormData();
  data.set("guest", guests[index]);
  data.set("email", `${guests[index].toLowerCase().replace(" ", ".")}@example.com`);
  data.set("phone", `+91 90000 1000${index}`);
  data.set("channel", ["Phone", "Email", "Website", "Walk-in", "Online Travel Agent"][index]);
  data.set("roomType", room.type);
  data.set("guests", String((index % 4) + 1));
  data.set("checkIn", checkIn);
  data.set("checkOut", checkOut);
  data.set("rate", String(room.baseRate));
  data.set("payment", "Pay at hotel");
  data.set("status", "Confirmed");
  data.set("sourceRef", "Demo generated");
  data.set("notes", "Sample booking generated for launch preview");
  addReservation(data);
}

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(`#${button.dataset.target}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

elements.reservationSearch.addEventListener("input", renderReservations);

elements.bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addReservation(new FormData(elements.bookingForm));
  const checkIn = elements.bookingForm.elements.checkIn.value;
  const checkOut = elements.bookingForm.elements.checkOut.value;
  elements.bookingForm.reset();
  elements.bookingForm.elements.checkIn.value = checkIn;
  elements.bookingForm.elements.checkOut.value = checkOut;
});

elements.bookingForm.elements.roomType.addEventListener("change", (event) => {
  const room = state.rooms.find((item) => item.type === event.target.value);
  if (room) elements.bookingForm.elements.rate.value = room.baseRate;
});

document.querySelector("#newBookingTop").addEventListener("click", () => {
  document.querySelector("#reservations").scrollIntoView({ behavior: "smooth", block: "start" });
  elements.bookingForm.elements.guest.focus();
});

document.querySelector("#seedBooking").addEventListener("click", seedBooking);
document.querySelector("#exportButton").addEventListener("click", exportCsv);
document.querySelector("#printButton").addEventListener("click", () => {
  addActivity("Arrival list opened for print");
  window.print();
});

elements.reservationRows.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "email") openEmailForReservation(id, "confirmation");
  if (action === "copy") copyReservation(id);
  if (action === "confirm") updateReservationStatus(id, "Confirmed");
  if (action === "cancel") updateReservationStatus(id, "Cancelled");
});

elements.roomGrid.addEventListener("change", (event) => {
  const input = event.target.closest("input[data-room-field]");
  if (!input) return;
  const room = state.rooms.find((item) => item.type === input.dataset.room);
  if (!room) return;
  room[input.dataset.roomField] = Number(input.value);
  if (room.available > room.total) room.available = room.total;
  saveState();
  addActivity(`${room.type} inventory updated`);
  renderAll();
});

elements.settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(elements.settingsForm);
  Object.keys(state.settings).forEach((key) => {
    const field = elements.settingsForm.elements[key];
    if (!field) return;
    state.settings[key] = field.type === "checkbox" ? field.checked : data.get(key);
  });
  state.settings.taxPercent = Number(state.settings.taxPercent);
  state.settings.slaMinutes = Number(state.settings.slaMinutes);
  saveState();
  addActivity("Launch settings saved");
  renderAll();
  showToast("Settings saved");
});

document.querySelectorAll("#taskList input").forEach((input) => {
  input.addEventListener("change", () => {
    state.tasks[input.dataset.task] = input.checked;
    saveState();
    addActivity(input.checked ? `Task completed: ${input.dataset.task}` : `Task reopened: ${input.dataset.task}`);
    showToast(input.checked ? "Task marked complete" : "Task reopened");
  });
});

elements.emailTemplate.addEventListener("change", () => renderEmailPreview());
elements.emailReservation.addEventListener("change", () => renderEmailPreview());

document.querySelector("#sendEmail").addEventListener("click", () => {
  openEmailForReservation(elements.emailReservation.value, elements.emailTemplate.value);
});

document.querySelector("#copyEmail").addEventListener("click", async () => {
  await navigator.clipboard.writeText(elements.emailBody.value);
  addActivity("Email template copied");
  showToast("Email copied");
});

document.querySelector("#resetDemo").addEventListener("click", () => {
  if (!confirm("Reset all demo reservations, rooms, settings, and activity?")) return;
  state = structuredClone(defaultState);
  saveState();
  renderAll();
  showToast("Demo reset");
});

window.addEventListener("DOMContentLoaded", () => {
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  elements.bookingForm.elements.checkIn.value = today;
  elements.bookingForm.elements.checkOut.value = tomorrow;
  elements.bookingForm.elements.rate.value = state.rooms[0]?.baseRate || 0;
  renderAll();
});
