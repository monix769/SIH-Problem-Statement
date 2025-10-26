// gps_simulator.js

const bus_no = "Bus 101";
let lat = 12.9716;
let lon = 77.5946;

setInterval(async () => {
  // Move bus randomly
  lat += (Math.random() - 0.5) * 0.001;
  lon += (Math.random() - 0.5) * 0.001;

  try {
    const res = await fetch("http://localhost:5000/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bus_no, latitude: lat, longitude: lon }),
    });

    const data = await res.json();
    console.log(data);
  } catch (err) {
    console.error("Error updating location:", err);
  }
}, 3000);
