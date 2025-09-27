// touch: restart nodemon to reload .env
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

// Basic contract:
// - POST /api/appointments { client_name, date, time, service_type }
// - GET  /api/appointments?date=YYYY-MM-DD (optional filter)
// - DELETE /api/appointments/:id
// Validation: no duplicated appointment with same date+time.

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const { SUPABASE_URL, SUPABASE_ANON_KEY, PORT } = process.env;

// Data Access Abstraction: Supabase or in-memory fallback
let db;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  db = {
    async list(date) {
      let q = supabase
        .from('appointments')
        .select('*')
        .order('date', { ascending: true })
        .order('time', { ascending: true });
      if (date) q = q.eq('date', String(date));
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
    async findByDateTime(date, time) {
      const { data, error } = await supabase
        .from('appointments')
        .select('id')
        .eq('date', date)
        .eq('time', time)
        .limit(1);
      if (error) throw error;
      return data?.[0] || null;
    },
    async insert(payload) {
      const { data, error } = await supabase
        .from('appointments')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    async remove(id) {
      const { error } = await supabase.from('appointments').delete().eq('id', id);
      if (error) throw error;
    }
  };
  console.log('[DB] Using Supabase backend');
} else {
  console.warn('[WARN] Missing SUPABASE_URL or SUPABASE_ANON_KEY. Using in-memory DB (volatile).');
  const mem = [];
  db = {
    async list(date) {
      const items = [...mem].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      return date ? items.filter((i) => i.date === date) : items;
    },
    async findByDateTime(date, time) {
      return mem.find((i) => i.date === date && i.time === time) || null;
    },
    async insert(payload) {
      const id = crypto.randomUUID();
      const row = { id, ...payload };
      mem.push(row);
      return row;
    },
    async remove(id) {
      const idx = mem.findIndex((i) => i.id === id);
      if (idx >= 0) mem.splice(idx, 1);
    }
  };
}

// Health
app.get('/health', (_req, res) => res.json({ ok: true }));

// List
app.get('/api/appointments', async (req, res) => {
  try {
    const { date } = req.query;
    const items = await db.list(date);
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Create with duplicate check
app.post('/api/appointments', async (req, res) => {
  try {
    let { client_name, date, time, service_type } = req.body || {};

    // Normalize: ISO date (YYYY-MM-DD) and HH:MM (24h)
    if (typeof date === 'string') date = date.trim();
    if (typeof time === 'string') time = time.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
      return res.status(400).json({ error: 'Invalid date. Use YYYY-MM-DD.' });
    }
    if (!/^\d{2}:\d{2}$/.test(time || '')) {
      return res.status(400).json({ error: 'Invalid time. Use HH:MM (24h).' });
    }
    if (!client_name) return res.status(400).json({ error: 'client_name is required' });

    // Duplicate check on date+time
    const existing = await db.findByDateTime(date, time);
    if (existing) {
      return res.status(409).json({ error: 'Duplicate slot: there is already an appointment at that date and time.' });
    }

    const payload = { client_name, date, time, service_type: service_type || 'Consulta' };
    const created = await db.insert(payload);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    const msg = (err && (err.message || err.error || String(err))) ?? '';
    if (msg.includes('duplicate key value') || msg.includes('appointments_unique_date_time') || msg.includes('Duplicate entry')) {
      return res.status(409).json({ error: 'Duplicate slot: there is already an appointment at that date and time.' });
    }
    res.status(500).json({ error: 'Failed to create appointment' });
  }
});

// Delete
app.delete('/api/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.remove(id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete appointment' });
  }
});

const listenPort = Number(PORT) || 3000;
app.listen(listenPort, () => {
  console.log(`Server listening on http://localhost:${listenPort}`);
});
