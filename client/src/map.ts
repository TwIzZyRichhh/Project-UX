import L from "leaflet";
import "leaflet/dist/leaflet.css";

const forkKnifeIcon = L.divIcon({
  className: "", // removes Leaflet's default white box
  html: `
    <div style="width:36px;height:36px;border-radius:50%;background:#0b6e7f;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>
        <path d="M7 2v20"/>
        <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>
      </svg>
    </div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18], // centre of the circle sits on the location
  popupAnchor: [0, -18],
});

// Adjust the field names to match what your API returns.
export interface MapRestaurant {
  name: string;
  location: string; // street address
  phone_number?: string;
  restaurant_type?: string;
  restaurant_description?: string;
  lat?: number; // use these if your database has them
  lng?: number;
}

const HELSINKI: L.LatLngTuple = [60.1699, 24.9384];

let map: L.Map | null = null;
let markersAdded = false;

/** Turns an address into coordinates (OpenStreetMap Nominatim), cached in localStorage. */
async function geocode(address: string): Promise<L.LatLngTuple | null> {
  const key = `geo:${address}`;
  const cached = localStorage.getItem(key);
  if (cached) return JSON.parse(cached) as L.LatLngTuple;

  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`;
  const res = await fetch(url);
  const data = (await res.json()) as { lat: string; lon: string }[];

  // Nominatim allows about 1 request per second
  await new Promise((r) => setTimeout(r, 1100));

  if (data.length === 0) return null;
  const pos: L.LatLngTuple = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
  localStorage.setItem(key, JSON.stringify(pos));
  return pos;
}

function popupContent(r: MapRestaurant): HTMLElement {
  const root = document.createElement("div");

  const title = document.createElement("strong");
  title.textContent = r.name;
  root.append(title);

  if (r.restaurant_type) {
    const type = document.createElement("div");
    type.textContent = r.restaurant_type;
    root.append(type);
  }
  if (r.restaurant_description) {
    const desc = document.createElement("p");
    desc.textContent = r.restaurant_description;
    root.append(desc);
  }
  const addr = document.createElement("p");
  addr.textContent = r.location + (r.phone_number ? ` · ${r.phone_number}` : "");
  root.append(addr);

  return root;
}

/**
 * Call this every time the Ravintolat page becomes visible.
 * The map can't measure itself while its section is hidden, so it creates
 * itself on first call and recalculates its size on every call.
 */
export async function showRestaurantMap(restaurants: MapRestaurant[]) {
  const el = document.getElementById("map");
  if (!el) return;

  if (!map) {
    map = L.map(el).setView(HELSINKI, 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
  }
  map.invalidateSize();

  if (markersAdded) return;
  markersAdded = true;

  const bounds = L.latLngBounds([]);
  for (const r of restaurants) {
    const pos: L.LatLngTuple | null =
      r.lat != null && r.lng != null ? [r.lat, r.lng] : await geocode(r.location);
    if (!pos) continue;
    L.marker(pos, { icon: forkKnifeIcon, title: r.name })
      .addTo(map)
      .bindPopup(popupContent(r));
    bounds.extend(pos);
  }
  if (bounds.isValid()) map.fitBounds(bounds, { padding: [40, 40] });
}