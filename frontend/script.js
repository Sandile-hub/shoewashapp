// Connect to backend
const API = "http://localhost:3000/api/bookings";


// Show sections
function showSection(id) {
  document.getElementById("book").classList.add("hidden");
  document.getElementById("track").classList.add("hidden");
  document.getElementById("pay").classList.add("hidden");

  document.getElementById(id).classList.remove("hidden");
}


// Get service price
function getPrice(service) {
  if (service === "Basic") return 50;
  if (service === "Deep") return 100;
  if (service === "Premium") return 150;
}


// Book wash → Send to MySQL
async function bookWash() {

  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;
  const service = document.getElementById("service").value;
  const brand = document.getElementById("brand").value;

  if (!name || !phone) {
    alert("Fill all fields");
    return;
  }

  try {

    const res = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        phone,
        service,
        brand,
        price: getPrice(service)
      })
    });

    const data = await res.json();

    if (!res.ok) {
      console.error(data);
      alert("Booking failed");
      return;
    }

    alert("Booking Saved! ID: " + data.id);

    document.getElementById("name").value = "";
    document.getElementById("phone").value = "";
    document.getElementById("brand").value = "";

    loadBookings();

  } catch (err) {
    console.error(err);
    alert("Cannot connect to server");
  }
}


// Load from database
async function loadBookings() {

  try {

    const res = await fetch(API);
    const data = await res.json();

    const table = document.getElementById("bookingTable");
    const select = document.getElementById("paymentBooking");

    table.innerHTML = "";
    select.innerHTML = "";

    data.forEach(b => {

      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${b.id}</td>
        <td>${b.name}</td>
        <td>${b.service}</td>
        <td>${b.status}</td>
      `;

      table.appendChild(row);

      if (!b.paid) {
        const option = document.createElement("option");
        option.value = b.id;
        option.textContent =
          `${b.id} - ${b.name} (R${b.price})`;

        select.appendChild(option);
      }

    });

  } catch (err) {
    console.error(err);
    alert("Cannot load bookings");
  }
}


// Pay → Update DB
async function makePayment() {

  const id =
    document.getElementById("paymentBooking").value;

  if (!id) return alert("No unpaid booking");

  try {

    await fetch(`${API}/${id}/pay`, {
      method: "PUT"
    });

    alert("Payment Successful");
    loadBookings();

  } catch (err) {
    console.error(err);
    alert("Payment failed");
  }
}


// Make functions visible to HTML
window.bookWash = bookWash;
window.makePayment = makePayment;
window.showSection = showSection;


// Load when page opens
loadBookings();
