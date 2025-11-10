const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database instance
const dbPath = path.join(__dirname, '..', 'database', 'voting.db');
const db = new sqlite3.Database(dbPath);

// Create database directory if it doesn't exist
const fs = require('fs');
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Connect to database and create tables if they don't exist
db.serialize(() => {
    // Create admin table
    db.run(`CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create candidates table
    db.run(`CREATE TABLE IF NOT EXISTS candidates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        vice_name TEXT NOT NULL,
        vision TEXT NOT NULL,
        mission TEXT NOT NULL,
        photo_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create students table
    db.run(`CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nisn TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        class TEXT NOT NULL,
        has_voted INTEGER DEFAULT 0, -- 0 = not voted, 1 = voted
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create votes table
    db.run(`CREATE TABLE IF NOT EXISTS votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        candidate_id INTEGER NOT NULL,
        voted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students (id),
        FOREIGN KEY (candidate_id) REFERENCES candidates (id)
    )`);

    // Insert default admin if doesn't exist
    db.get("SELECT id FROM admins WHERE username = ?", ["admin"], (err, row) => {
        if (err) {
            console.error("Error checking admin:", err.message);
        } else if (!row) {
            const bcrypt = require('bcryptjs');
            const saltRounds = 10;
            const defaultPassword = bcrypt.hashSync("admin123", saltRounds);
            
            db.run(
                "INSERT INTO admins (username, password) VALUES (?, ?)",
                ["admin", defaultPassword],
                (err) => {
                    if (err) {
                        console.error("Error creating default admin:", err.message);
                    } else {
                        console.log("Default admin user created: admin / admin123");
                    }
                }
            );
        }
    });
});

module.exports = db;