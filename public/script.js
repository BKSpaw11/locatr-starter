// Client-side code for realtime map + chat
const socket = io();

const nameInput = document.getElementById('nameInput');
const shareBtn = document.getElementById('shareBtn');
const statusEl = document.getElementById('status');
const usersEl = document.getElementById('users');

// Persist a display name in localStorage
nameInput.value = localStorage.getItem('displayName') || '';
nameInput.addEventListener('change', () => {
  const name = nameInput.value.trim();
  localStorage.setItem('displayName', name);
  socket.emit('hello', { name });
});

// Initialize map
const map = L.map('map');
const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
});
osm.addTo(map);

// Track all user markers by socket id
const markers = new Map();

function upsertUserCard(u) {
  let li = document.querySelector(`[data-user="${u.id}"]`);
  const lastSeen = new Date(u.lastSeen ?? Date.now());
  if (!li) {
    li = document.createElement('li');
    li.dataset.user = u.id;
    li.innerHTML = `<span class="dot"></span><strong></strong><small></small>`;
    usersEl.appendChild(li);
  }
  li.querySelector('strong').textContent = u.name || 'Anonymous';
  const coords = (typeof u.lat === 'number' && typeof u.lng === 'number') ? `(${u.lat.toFixed(5)}, ${u.lng.toFixed(5)})` : '(no location yet)';
  li.querySelector('small').textContent = ` • last seen ${lastSeen.toLocaleTimeString()} • ${coords}`;
}

function upsertMarker(u) {
  if (typeof u.lat !== 'number' || typeof u.lng !== 'number') return;
  let m = markers.get(u.id);
  if (!m) {
    m = L.marker([u.lat, u.lng]);
    m.addTo(map);
    markers.set(u.id, m);
  } else {
    m.setLatLng([u.lat, u.lng]);
  }
  const popup = `<b>${u.name || 'Anonymous'}</b><br>${u.lat.toFixed(5)}, ${u.lng.toFixed(5)}`;
  m.bindPopup(popup);
}

function removeUser(id) {
  const li = document.querySelector(`[data-user="${id}"]`);
  if (li) li.remove();
  const m = markers.get(id);
  if (m) {
    map.removeLayer(m);
    markers.delete(id);
  }
}

// Socket events
socket.on('bootstrap', (all) => {
  const entries = Object.entries(all);
  let bounds = [];
  for (const [id, u] of entries) {
    upsertUserCard({ id, ...u });
    if (typeof u.lat === 'number' && typeof u.lng === 'number') {
      upsertMarker({ id, ...u });
      bounds.push([u.lat, u.lng]);
    }
  }
  if (bounds.length) {
    map.fitBounds(bounds, { padding: [40, 40] });
  } else {
    map.setView([39.8283, -98.5795], 4);
  }
  const name = localStorage.getItem('displayName') || '';
  if (name) socket.emit('hello', { name });
});

socket.on('user:update', (u) => {
  upsertUserCard(u);
  upsertMarker(u);
});

socket.on('user:remove', ({ id }) => {
  removeUser(id);
});

// Share my location
let watchId = null;
shareBtn.addEventListener('click', () => {
  if (!('geolocation' in navigator)) {
    statusEl.textContent = 'Geolocation is not supported in this browser.';
    return;
  }
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
    shareBtn.textContent = 'Share my location';
    statusEl.textContent = 'Stopped sharing location.';
    return;
  }
  statusEl.textContent = 'Requesting location permission…';
  watchId = navigator.geolocation.watchPosition(
    (pos) => {
      const { latitude: lat, longitude: lng, accuracy } = pos.coords;
      statusEl.textContent = `Sharing: ${lat.toFixed(5)}, ${lng.toFixed(5)} (±${Math.round(accuracy)}m)`;
      socket.emit('position', { lat, lng, accuracy });
      if (markers.size === 0) map.setView([lat, lng], 14);
    },
    (err) => {
      statusEl.textContent = 'Location error: ' + err.message;
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
  );
  shareBtn.textContent = 'Stop sharing';
});

// --- Simple chat ---
const chatList = document.getElementById('chatList');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');

function addChat(msg) {
  const li = document.createElement('li');
  const when = new Date(msg.ts || Date.now()).toLocaleTimeString();
  li.textContent = `[${when}] ${msg.name || 'Anonymous'}: ${msg.text}`;
  chatList.appendChild(li);
  chatList.scrollTop = chatList.scrollHeight;
}

socket.on('chat:bootstrap', (msgs) => {
  chatList.innerHTML = '';
  msgs.forEach(addChat);
});

socket.on('chat:message', addChat);

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  socket.emit('chat:message', { text });
  chatInput.value = '';
});

