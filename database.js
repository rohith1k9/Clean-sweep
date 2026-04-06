const sqlite3 = require('sqlite3').verbose();

const DBSOURCE = "hostel.db";

let db = new sqlite3.Database(DBSOURCE, (err) => {
    if (err) {
      console.error(err.message);
      throw err;
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            registration_number TEXT UNIQUE,
            room_number TEXT,
            hostel_type TEXT,
            block_name TEXT,
            role TEXT DEFAULT 'student'
            )`,
        (err) => {
            if (err) {
                // Table already created
            }
        });
        
        db.run(`CREATE TABLE IF NOT EXISTS slots (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            start_time TEXT,
            end_time TEXT,
            hostel_type TEXT,
            block_name TEXT,
            capacity INTEGER DEFAULT 10
            )`,
        (err) => {
            if (err) {
                // Table already created
            }
        });

        db.run(`CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            slot_id INTEGER,
            date TEXT,
            status TEXT DEFAULT 'Pending',
            rating INTEGER DEFAULT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(slot_id) REFERENCES slots(id)
            )`,
        (err) => {
            if (err) {
                // Table already created
            }
        });
    }
});

module.exports = db;
