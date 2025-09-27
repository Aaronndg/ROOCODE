const api = {
  list: async (date) => {
    const url = date ? `/api/appointments?date=${encodeURIComponent(date)}` : '/api/appointments';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Error al cargar');
    return await res.json();
  },
  create: async (payload) => {
    const res = await fetch('/api/appointments', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Error al crear');
    return data;
  },
  remove: async (id) => {
    const res = await fetch(`/api/appointments/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Error al eliminar');
  }
};

const form = document.querySelector('#appointment-form');
const tbody = document.querySelector('#table tbody');
const refreshBtn = document.querySelector('#refresh');
const filterDate = document.querySelector('#filter-date');

async function load() {
  const date = filterDate.value || undefined;
  const items = await api.list(date);
  tbody.innerHTML = '';
  for (const it of items) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${it.date}</td><td>${it.time}</td><td>${it.client_name}</td><td>${it.service_type || ''}</td><td><button data-id="${it.id}">Eliminar</button></td>`;
    tbody.appendChild(tr);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    await api.create(data);
    form.reset();
    await load();
    alert('Cita creada.');
  } catch (err) {
    alert(err.message);
  }
});

tbody.addEventListener('click', async (e) => {
  if (e.target.tagName === 'BUTTON') {
    const id = e.target.getAttribute('data-id');
    try {
      await api.remove(id);
      await load();
    } catch (err) { alert(err.message); }
  }
});

refreshBtn.addEventListener('click', load);
window.addEventListener('DOMContentLoaded', load);
