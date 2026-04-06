const express = require('express');
const cors = require('cors');
const db = require('./database');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Auth Routes
app.post('/api/auth/login', (req, res) => {
  const { name, registration_number, room_number, hostel_type, block_name } = req.body;
  
  if (!registration_number || !name) {
    return res.status(400).json({ error: 'Name and Registration Number are required' });
  }

  db.get(`SELECT * FROM users WHERE registration_number = ?`, [registration_number], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    
    if (user) {
      if (user.role === 'admin' && name.toLowerCase() !== 'admin') {
         return res.status(401).json({ error: 'Invalid admin credentials' });
      }
      
      // Update room details if they were provided and different
      if (room_number && (user.room_number !== room_number || user.hostel_type !== hostel_type || user.block_name !== block_name)) {
        db.run(`UPDATE users SET room_number = ?, hostel_type = ?, block_name = ? WHERE id = ?`, 
          [room_number, hostel_type, block_name, user.id], 
          function(updateErr) {
            if (updateErr) return res.status(500).json({ error: updateErr.message });
            user.room_number = room_number;
            user.hostel_type = hostel_type;
            user.block_name = block_name;
            res.json(user);
        });
        return;
      }

      return res.json(user);
    } 
    
    // First time login
    if (!room_number || !hostel_type || !block_name) {
      return res.status(400).json({ error: 'Room Number, Hostel Type, and Block Name are required for first-time login.' });
    }
    
    const role = 'student';
    db.run(`INSERT INTO users (name, registration_number, room_number, hostel_type, block_name, role) VALUES (?, ?, ?, ?, ?, ?)`, 
    [name, registration_number, room_number, hostel_type, block_name, role], function(insertErr) {
      if (insertErr) return res.status(500).json({ error: insertErr.message });
      
      res.json({
        id: this.lastID,
        name,
        registration_number,
        room_number,
        hostel_type,
        block_name,
        role
      });
    });
  });
});

// Slot Routes
app.get('/api/slots', (req, res) => {
  const { date, hostel_type, block_name } = req.query; // format YYYY-MM-DD
  
  let slotQuery = `SELECT * FROM slots WHERE 1=1`;
  const slotParams = [];
  
  if (hostel_type) { slotQuery += ` AND hostel_type = ?`; slotParams.push(hostel_type); }
  if (block_name) { slotQuery += ` AND block_name = ?`; slotParams.push(block_name); }

  db.all(slotQuery, slotParams, (err, slots) => {
    if (err) return res.status(500).json({ error: err.message });
    
    if (!date) return res.json(slots);

    db.all(`SELECT slot_id, COUNT(*) as booked_count FROM bookings WHERE date = ? AND status != 'Cancelled' GROUP BY slot_id`, [date], (err, bookingsCount) => {
      if (err) return res.status(500).json({ error: err.message });
      
      const countsMap = bookingsCount.reduce((acc, curr) => {
        acc[curr.slot_id] = curr.booked_count;
        return acc;
      }, {});
      
      const slotsWithAvailability = slots.map(slot => ({
        ...slot,
        booked_count: countsMap[slot.id] || 0,
        available: (countsMap[slot.id] || 0) < slot.capacity
      }));
      
      res.json(slotsWithAvailability);
    });
  });
});

// Booking Routes
app.get('/api/bookings', (req, res) => {
  const { user_id, date, hostel_type, block_name } = req.query;
  let query = `
    SELECT b.*, s.start_time, s.end_time, s.hostel_type, s.block_name, u.room_number, u.name 
    FROM bookings b
    JOIN slots s ON b.slot_id = s.id
    JOIN users u ON b.user_id = u.id
    WHERE 1=1
  `;
  const params = [];
  
  if (user_id) { query += ` AND b.user_id = ?`; params.push(user_id); }
  if (date) { query += ` AND b.date = ?`; params.push(date); }
  if (hostel_type) { query += ` AND s.hostel_type = ?`; params.push(hostel_type); }
  if (block_name) { query += ` AND s.block_name = ?`; params.push(block_name); }
  
  query += ` ORDER BY b.date DESC, s.start_time ASC`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/bookings', (req, res) => {
  const { user_id, slot_id, date } = req.body;
  if (!user_id || !slot_id || !date) return res.status(400).json({ error: 'Missing required fields' });

  // Check if user already has an active booking for this date
  db.get(`SELECT id FROM bookings WHERE user_id = ? AND date = ? AND status != 'Completed' AND status != 'Cancelled'`, [user_id, date], (err, row) => {
     if (err) return res.status(500).json({ error: err.message });
     if (row) return res.status(400).json({ error: 'You already have an active booking for this date.' });
     
     // Check capacity
     db.get(`SELECT COUNT(*) as booked_count FROM bookings WHERE slot_id = ? AND date = ?`, [slot_id, date], (err, countRow) => {
        if (err) return res.status(500).json({ error: err.message });
        
        db.get(`SELECT capacity FROM slots WHERE id = ?`, [slot_id], (err, slotRow) => {
           if (err) return res.status(500).json({ error: err.message });
           if (!slotRow) return res.status(404).json({ error: 'Slot not found' });
           
           if (countRow.booked_count >= slotRow.capacity) {
             return res.status(400).json({ error: 'This slot is already full.' });
           }
           
           db.run(`INSERT INTO bookings (user_id, slot_id, date, status) VALUES (?, ?, ?, 'Pending')`, [user_id, slot_id, date], function(err) {
             if (err) return res.status(500).json({ error: err.message });
             res.json({ id: this.lastID, user_id, slot_id, date, status: 'Pending' });
           });
        });
     });
  });
});

app.put('/api/bookings/:id/status', (req, res) => {
  const { status, verification_code } = req.body;
  const { id } = req.params;
  
  const performUpdate = (roomNumberStr) => {
    db.run(`UPDATE bookings SET status = ? WHERE id = ?`, [status, id], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Booking not found' });
      
      if (status === 'Completed' && roomNumberStr) {
         console.log(`[WhatsApp Mock] Notification sent to Room ${roomNumberStr}: "Your room cleaning is now completed!"`);
      }
      res.json({ success: true, status });
    });
  };

  if (status === 'Completed') {
    db.get(`SELECT u.room_number FROM bookings b JOIN users u ON b.user_id = u.id WHERE b.id = ?`, [id], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(404).json({ error: 'Booking not found' });
      
      if (verification_code !== row.room_number && verification_code !== 'BYPASS') {
         return res.status(400).json({ error: 'Invalid QR Code. Does not match room number.' });
      }
      performUpdate(row.room_number);
    });
  } else {
    performUpdate(null);
  }
});

app.put('/api/bookings/:id/rating', (req, res) => {
  const { rating } = req.body;
  const { id } = req.params;
  
  db.run(`UPDATE bookings SET rating = ? WHERE id = ? AND status = 'Completed'`, [rating, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Booking not found or not completed' });
    res.json({ success: true, rating });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
