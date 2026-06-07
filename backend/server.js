const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Supabase Initialization
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_KEY || '';

let supabase = null;
if (SUPABASE_URL && SUPABASE_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  console.log("Supabase client initialized successfully.");
  seedUsers();
} else {
  console.warn("WARNING: Supabase credentials not found in backend/.env. Please configure them!");
}

// Seed helper function to populate default users in Supabase
async function seedUsers() {
  try {
    const { count, error } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.warn("Could not check if users exist (make sure tables are created in Supabase SQL editor):", error.message);
      return;
    }

    if (count === 0) {
      console.log("Seeding default users into Supabase database...");
      const hash = bcrypt.hashSync('yud123', 10);
      
      const seedData = [];
      // Main Admin
      seedData.push({ name: 'Main Admin', email: 'admin@swachhnet.com', password: hash, role: 'main_admin', zone: 'All', area: 'All' });
      // Citizen
      seedData.push({ name: 'Citizen User', email: 'citizen@swachhnet.com', password: hash, role: 'citizen', zone: 'Unknown', area: 'Unknown' });
      
      // Zone Admins
      const zones = ['North', 'South', 'East', 'West'];
      zones.forEach(z => {
        seedData.push({ name: `${z} Zone Admin`, email: `${z.toLowerCase()}@swachhnet.com`, password: hash, role: 'zone_admin', zone: z, area: 'All' });
      });

      // Area Admins
      const cbeAreas = {
        "North": ["Gandhipuram", "RS Puram", "Saibaba Colony", "Tatabad", "Selvapuram", "Ganapathy"],
        "South": ["Singanallur", "Ramanathapuram", "Podanur", "Sundarapuram"],
        "East": ["Peelamedu", "Kalapatti", "Chinniyampalayam"],
        "West": ["Kuniamuthur", "Madukkarai", "Kovaipudur"]
      };

      Object.entries(cbeAreas).forEach(([zoneName, areas]) => {
        areas.forEach(areaName => {
          const emailPrefix = areaName.toLowerCase().replace(/\s+/g, '');
          seedData.push({
            name: `${areaName} Admin`,
            email: `${emailPrefix}@swachhnet.com`,
            password: hash,
            role: 'sub_admin',
            zone: zoneName,
            area: areaName
          });
        });
      });

      const { error: insertError } = await supabase.from('users').insert(seedData);
      if (insertError) {
        console.error("Error seeding users:", insertError.message);
      } else {
        console.log("Seeded all default users successfully.");
      }
    }
  } catch (err) {
    console.error("Error checking/seeding users:", err.message);
  }
}

const SECRET = 'swachh-bharat-secret-key';

// AUTH ROUTES
app.post('/api/auth/login', async (req, res) => {
  const { email, password, role } = req.body;
  if (!supabase) return res.status(503).json({ error: "Database not connected. Configure backend/.env" });
  
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('role', role)
      .maybeSingle();

    if (error || !user) {
      return res.status(401).json({ error: "Invalid credentials or role" });
    }

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Invalid credentials or role" });
    }

    const token = jwt.sign({ id: user.id, role: user.role, zone: user.zone, area: user.area }, SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, zone: user.zone, area: user.area } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  const hash = bcrypt.hashSync(password, 10);
  if (!supabase) return res.status(503).json({ error: "Database not connected. Configure backend/.env" });

  try {
    const { data, error } = await supabase
      .from('users')
      .insert([{ name, email, password: hash, role: 'citizen', zone: 'Unknown', area: 'Unknown' }])
      .select()
      .maybeSingle();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ id: data.id, name: data.name, email: data.email, role: 'citizen' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// COMPLAINTS ROUTES
app.get('/api/complaints', async (req, res) => {
  const { zone, area, user_id } = req.query;
  if (!supabase) return res.status(503).json({ error: "Database not connected. Configure backend/.env" });

  try {
    let query = supabase
      .from('complaints')
      .select(`
        *,
        users (
          name
        )
      `)
      .order('created_at', { ascending: false });

    if (zone && zone !== 'All') query = query.eq('assigned_zone', zone);
    if (area && area !== 'All') query = query.eq('assigned_area', area);
    if (user_id) query = query.eq('user_id', user_id);

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });

    // Format the response rows to match the frontend expectations
    const formatted = data.map(c => ({
      ...c,
      reporter_name: c.users ? c.users.name : 'Citizen User'
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/complaints', async (req, res) => {
  const { user_id, title, description, image, assigned_zone, assigned_area, created_at } = req.body;
  if (!supabase) return res.status(503).json({ error: "Database not connected. Configure backend/.env" });

  const timestamp = created_at || new Date().toISOString();
  try {
    const { data, error } = await supabase
      .from('complaints')
      .insert([{
        user_id,
        title,
        description,
        image,
        assigned_zone: assigned_zone || 'Unknown',
        assigned_area: assigned_area || 'Unknown',
        created_at: timestamp
      }])
      .select()
      .maybeSingle();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ id: data.id, status: 'pending', created_at: timestamp });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/complaints/:id', async (req, res) => {
  const { status, assigned_sub_admin } = req.body;
  const { id } = req.params;
  if (!supabase) return res.status(503).json({ error: "Database not connected. Configure backend/.env" });

  try {
    const updateData = {};
    if (status !== undefined) updateData.status = status;
    if (assigned_sub_admin !== undefined) updateData.assigned_sub_admin = assigned_sub_admin;

    const { error } = await supabase
      .from('complaints')
      .update(updateData)
      .eq('id', id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ updated: 1 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// START SERVER
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
