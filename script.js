const PACKAGES = {
  Ooty: { price: 4500, stay: "3-Star Resort Stay", food: "Breakfast & Dinner", places: "Botanical Garden, Doddabetta, Ooty Lake" },
  Kodaikanal: { price: 4200, stay: "Hillview Cottage", food: "Breakfast & Dinner", places: "Kodai Lake, Coaker's Walk, Pillar Rocks" },
  Munnar: { price: 5000, stay: "Tea Estate Homestay", food: "Breakfast, Lunch & Dinner", places: "Eravikulam, Tea Museum, Mattupetty Dam" }
};

function getBookings() {
  return JSON.parse(localStorage.getItem("tripBookings") || "[]");
}

function saveBookings(data) {
  localStorage.setItem("tripBookings", JSON.stringify(data));
}

function initBookingPage() {
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const pkgParam = params.get("package");
  const pkgSelect = document.getElementById("package");
  const personsInput = document.getElementById("persons");
  const totalBox = document.getElementById("totalAmount");
  const msgBox = document.getElementById("bookingMsg");

  if (pkgParam && PACKAGES[pkgParam]) {
    pkgSelect.value = pkgParam;
  }

  function updateTotal() {
    const pkg = PACKAGES[pkgSelect.value];
    const persons = Math.max(1, parseInt(personsInput.value || "1", 10));
    const total = pkg.price * persons;
    totalBox.textContent = "Total Estimated Amount: ₹" + total.toLocaleString("en-IN");
  }

  pkgSelect.addEventListener("change", updateTotal);
  personsInput.addEventListener("input", updateTotal);
  updateTotal();

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("userName").value.trim();
    const phone = document.getElementById("userPhone").value.trim();
    const pkgName = pkgSelect.value;
    const roomType = document.getElementById("roomType").value;
    const foodType = document.getElementById("foodType").value;
    const persons = parseInt(personsInput.value, 10);
    const travelDate = document.getElementById("travelDate").value;

    if (!name || phone.length < 10 || !travelDate || persons < 1) {
      msgBox.className = "msg error";
      msgBox.textContent = "Please fill all fields properly (valid 10-digit phone number required).";
      return;
    }

    const newBooking = {
      id: "BK" + Date.now().toString().slice(-5),
      name,
      phone,
      packageName: pkgName,
      roomType,
      foodType,
      persons,
      travelDate,
      totalAmount: PACKAGES[pkgName].price * persons,
      status: "Pending"
    };

    const bookings = getBookings();
    bookings.unshift(newBooking);
    saveBookings(bookings);

    msgBox.className = "msg success";
    msgBox.textContent = "Booking submitted! Booking ID: " + newBooking.id + " (Status: Pending Admin Approval)";
    form.reset();
    updateTotal();
  });
}

function initAdminLogin() {
  const loginForm = document.getElementById("adminLoginForm");
  if (!loginForm) return;

  const msgBox = document.getElementById("loginMsg");
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value.trim();

    if (user === "admin" && pass === "1234") {
      sessionStorage.setItem("adminLoggedIn", "true");
      window.location.href = "admin-dashboard.html";
    } else {
      msgBox.className = "msg error";
      msgBox.textContent = "Invalid credentials! Demo login: admin / 1234";
    }
  });
}

function initAdminDashboard() {
  const tbody = document.getElementById("bookingsTableBody");
  if (!tbody) return;

  if (sessionStorage.getItem("adminLoggedIn") !== "true") {
    window.location.href = "admin-login.html";
    return;
  }

  function renderTable() {
    const bookings = getBookings();
    document.getElementById("totalCount").textContent = bookings.length;
    document.getElementById("pendingCount").textContent = bookings.filter(b => b.status === "Pending").length;
    document.getElementById("confirmedCount").textContent = bookings.filter(b => b.status === "Confirmed").length;

    if (bookings.length === 0) {
      tbody.innerHTML = "<tr><td colspan='9' style='text-align:center;'>No bookings yet. Book a trip from User page!</td></tr>";
      return;
    }

    tbody.innerHTML = bookings.map((b, index) => `
      <tr>
        <td>${b.id}</td>
        <td>${b.name}</td>
        <td>${b.phone}</td>
        <td>${b.packageName}</td>
        <td>${b.roomType} | ${b.foodType}</td>
        <td>${b.persons}</td>
        <td>${b.travelDate}</td>
        <td><span class="status-${b.status}">${b.status}</span></td>
        <td>
          <button class="btn btn-approve" onclick="updateStatus(${index}, 'Confirmed')">Approve</button>
          <button class="btn btn-reject" onclick="updateStatus(${index}, 'Rejected')">Reject</button>
        </td>
      </tr>
    `).join("");
  }

  window.updateStatus = function (index, newStatus) {
    const bookings = getBookings();
    if (bookings[index]) {
      bookings[index].status = newStatus;
      saveBookings(bookings);
      renderTable();
    }
  };

  renderTable();
}

document.addEventListener("DOMContentLoaded", function () {
  initBookingPage();
  initAdminLogin();
  initAdminDashboard();
});