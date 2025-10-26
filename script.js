// Initialize map
const map = L.map("map").setView([12.9716, 77.5946], 12);

// Add OSM tiles
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
  attribution: "© OpenStreetMap contributors"
}).addTo(map);

// Custom bus icon
const busIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/61/61205.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

const markers = {};

// Smooth movement
function moveMarkerSmoothly(marker, newLatLng) {
  const duration = 1000;
  const frames = 30;
  const startLatLng = marker.getLatLng();
  let frame = 0;
  const interval = setInterval(() => {
    frame++;
    const lat = startLatLng.lat + (newLatLng.lat - startLatLng.lat) * (frame / frames);
    const lng = startLatLng.lng + (newLatLng.lng - startLatLng.lng) * (frame / frames);
    marker.setLatLng([lat, lng]);
    if (frame === frames) clearInterval(interval);
  }, duration / frames);
}

// Fetch bus data
async function fetchVehicles() {
  try {
    const res = await fetch("http://localhost:5000/vehicles");
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const vehicles = await res.json();

    console.log(vehicles); // ✅ Debug

    vehicles.forEach(({ bus_no, latitude, longitude }) => {
      if (markers[bus_no]) {
        moveMarkerSmoothly(markers[bus_no], L.latLng(latitude, longitude));
      } else {
        markers[bus_no] = L.marker([latitude, longitude], { icon: busIcon })
          .addTo(map)
          .bindPopup(`🚌 Bus: ${bus_no}`);
      }
    });
  } catch (err) {
    console.error("Error fetching vehicles:", err);
  }
}

fetchVehicles();
setInterval(fetchVehicles, 5000);
