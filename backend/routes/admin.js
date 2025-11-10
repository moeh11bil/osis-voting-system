const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { generateToken, verifyToken } = require('../utils/auth');
const db = require('../config/database');

const router = express.Router();

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '..', 'uploads', 'candidates');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Generate unique filename
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'candidate-' + uniqueSuffix + ext);
    }
});

const fileFilter = (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

// File filter for Excel files
const excelFileFilter = (req, file, cb) => {
    // Accept Excel files
    const allowedTypes = [
        'application/vnd.ms-excel', // .xls
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' // .xlsx
    ];
    
    if (allowedTypes.includes(file.mimetype) || 
        file.originalname.endsWith('.xls') || 
        file.originalname.endsWith('.xlsx')) {
        cb(null, true);
    } else {
        cb(new Error('Only Excel files are allowed!'), false);
    }
};

// Multer configuration for Excel files
const excelUpload = multer({
    storage: storage, // Use same storage as images
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit for Excel files
    },
    fileFilter: excelFileFilter
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: fileFilter
});

// Middleware to verify admin token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    const user = verifyToken(token);
    if (!user) {
        return res.status(403).json({ message: 'Invalid or expired token' });
    }

    req.user = user;
    next();
};

// Admin login
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password required' });
    }

    db.get('SELECT * FROM admins WHERE username = ?', [username], (err, admin) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }

        if (!admin) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        bcrypt.compare(password, admin.password, (err, isMatch) => {
            if (err) {
                return res.status(500).json({ message: 'Error comparing passwords' });
            }

            if (!isMatch) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }

            const token = generateToken(admin.id);
            res.json({ 
                message: 'Login successful', 
                token,
                admin: { id: admin.id, username: admin.username }
            });
        });
    });
});

// Get all candidates (protected)
router.get('/candidates', authenticateToken, (req, res) => {
    db.all('SELECT * FROM candidates ORDER BY id ASC', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(rows);
    });
});

// Create candidate (protected) - with optional file upload
router.post('/candidates', authenticateToken, upload.single('photo'), (req, res) => {
    const { name, vice_name, vision, mission } = req.body;
    const photoPath = req.file ? `/uploads/candidates/${req.file.filename}` : null;

    if (!name || !vice_name || !vision || !mission) {
        return res.status(400).json({ message: 'All fields except photo are required' });
    }

    db.run(
        'INSERT INTO candidates (name, vice_name, vision, mission, photo_url) VALUES (?, ?, ?, ?, ?)',
        [name, vice_name, vision, mission, photoPath],
        function(err) {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }
            res.json({ 
                message: 'Candidate created successfully', 
                id: this.lastID 
            });
        }
    );
});

// Update candidate (protected) - with optional file upload
router.put('/candidates/:id', authenticateToken, upload.single('photo'), (req, res) => {
    const { id } = req.params;
    const { name, vice_name, vision, mission } = req.body;
    const photoPath = req.file ? `/uploads/candidates/${req.file.filename}` : null;

    if (!name || !vice_name || !vision || !mission) {
        return res.status(400).json({ message: 'All fields except photo are required' });
    }

    // If a new photo is uploaded, we need to get the current photo to delete it
    if (photoPath) {
        db.get('SELECT photo_url FROM candidates WHERE id = ?', [id], (err, candidate) => {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }

            // Delete old photo if it exists
            if (candidate && candidate.photo_url) {
                const oldPhotoPath = path.join(__dirname, '..', candidate.photo_url);
                if (fs.existsSync(oldPhotoPath) && oldPhotoPath.includes('uploads/candidates/')) {
                    fs.unlinkSync(oldPhotoPath);
                }
            }

            // Update candidate with new photo
            db.run(
                'UPDATE candidates SET name = ?, vice_name = ?, vision = ?, mission = ?, photo_url = ? WHERE id = ?',
                [name, vice_name, vision, mission, photoPath, id],
                function(err) {
                    if (err) {
                        return res.status(500).json({ message: 'Database error' });
                    }
                    if (this.changes === 0) {
                        return res.status(404).json({ message: 'Candidate not found' });
                    }
                    res.json({ message: 'Candidate updated successfully' });
                }
            );
        });
    } else {
        // Update without changing the photo
        db.run(
            'UPDATE candidates SET name = ?, vice_name = ?, vision = ?, mission = ? WHERE id = ?',
            [name, vice_name, vision, mission, id],
            function(err) {
                if (err) {
                    return res.status(500).json({ message: 'Database error' });
                }
                if (this.changes === 0) {
                    return res.status(404).json({ message: 'Candidate not found' });
                }
                res.json({ message: 'Candidate updated successfully' });
            }
        );
    }
});

// Delete candidate (protected)
router.delete('/candidates/:id', authenticateToken, (req, res) => {
    const { id } = req.params;

    // First, get the candidate to retrieve photo path for deletion
    db.get('SELECT photo_url FROM candidates WHERE id = ?', [id], (err, candidate) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }

        if (!candidate) {
            return res.status(404).json({ message: 'Candidate not found' });
        }

        // Delete the associated photo file if it exists
        if (candidate.photo_url) {
            const photoPath = path.join(__dirname, '..', candidate.photo_url);
            if (fs.existsSync(photoPath) && photoPath.includes('uploads/candidates/')) {
                fs.unlinkSync(photoPath);
            }
        }

        // Now delete the candidate record
        db.run('DELETE FROM candidates WHERE id = ?', [id], function(err) {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ message: 'Candidate not found' });
            }
            res.json({ message: 'Candidate deleted successfully' });
        });
    });
});

// Get all students (protected)
router.get('/students', authenticateToken, (req, res) => {
    db.all('SELECT * FROM students ORDER BY name ASC', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(rows);
    });
});

// Create student (protected)
router.post('/students', authenticateToken, (req, res) => {
    const { nisn, name, class: studentClass } = req.body;

    if (!nisn || !name || !studentClass) {
        return res.status(400).json({ message: 'NISN, name, and class are required' });
    }

    db.run(
        'INSERT INTO students (nisn, name, class) VALUES (?, ?, ?)',
        [nisn, name, studentClass],
        function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ message: 'Student with this NISN already exists' });
                }
                return res.status(500).json({ message: 'Database error' });
            }
            res.json({
                message: 'Student created successfully',
                id: this.lastID
            });
        }
    );
});

// Update student (protected)
router.put('/students/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    const { nisn, name, class: studentClass } = req.body;

    if (!name || !studentClass) {
        return res.status(400).json({ message: 'Name and class are required' });
    }

    db.run(
        'UPDATE students SET nisn = ?, name = ?, class = ? WHERE id = ?',
        [nisn, name, studentClass, id],
        function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ message: 'Student with this NISN already exists' });
                }
                return res.status(500).json({ message: 'Database error' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ message: 'Student not found' });
            }
            res.json({ message: 'Student updated successfully' });
        }
    );
});

// Delete student (protected)
router.delete('/students/:id', authenticateToken, (req, res) => {
    const { id } = req.params;

    // First check if student exists
    db.get('SELECT * FROM students WHERE id = ?', [id], (err, student) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Prevent deletion if student has voted
        if (student.has_voted) {
            return res.status(400).json({ message: 'Cannot delete student who has voted' });
        }

        // Delete the student record
        db.run('DELETE FROM students WHERE id = ?', [id], function(err) {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ message: 'Student not found' });
            }
            res.json({ message: 'Student deleted successfully' });
        });
    });
});

// Import students from Excel (protected)
router.post('/import-students', authenticateToken, excelUpload.single('file'), (req, res) => {
    console.log('Import students endpoint called');
    
    // Check if file was uploaded
    if (!req.file) {
        console.log('No file uploaded');
        return res.status(400).json({ message: 'No file uploaded' });
    }
    
    console.log('File received:', req.file.originalname, 'at path:', req.file.path);
    
    try {
        console.log('Attempting to load xlsx library');
        const XLSX = require('xlsx');
        console.log('XLSX library loaded successfully');
        
        console.log('Attempting to read Excel file');
        const workbook = XLSX.readFile(req.file.path);
        console.log('Excel file read successfully');
        
        const sheetName = workbook.SheetNames[0];
        console.log('Sheet name:', sheetName);
        
        const sheet = workbook.Sheets[sheetName];
        console.log('Sheet accessed successfully');
        
        // Convert sheet to JSON
        const data = XLSX.utils.sheet_to_json(sheet);
        console.log('Excel converted to JSON, found', data.length, 'rows');
        
        if (!data || data.length === 0) {
            // Clean up uploaded file
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            console.log('Excel file is empty');
            return res.status(400).json({ message: 'Excel file is empty or invalid' });
        }

        // Validate required columns
        const requiredColumns = ['NISN', 'Name', 'Class'];
        const firstRow = data[0];
        
        for (const col of requiredColumns) {
            if (!(col in firstRow)) {
                // Clean up uploaded file
                if (fs.existsSync(req.file.path)) {
                    fs.unlinkSync(req.file.path);
                }
                console.log('Missing required column:', col);
                return res.status(400).json({ message: `Missing required column: ${col}` });
            }
        }
        
        // Process all rows first before database operations to validate data
        const validRows = [];
        for (let i = 0; i < data.length; i++) {
            const row = data[i];
            
            // Skip empty rows
            if (!row.NISN && !row.Name && !row.Class) {
                continue;
            }

            const nisn = row.NISN?.toString()?.trim();
            const name = row.Name?.toString()?.trim();
            const studentClass = row.Class?.toString()?.trim();
            
            // Validate row data
            if (!nisn || !name || !studentClass) {
                // Clean up uploaded file
                if (fs.existsSync(req.file.path)) {
                    fs.unlinkSync(req.file.path);
                }
                console.log('Invalid row data at index', i);
                return res.status(400).json({ 
                    message: `Row ${i + 2}: Missing required field(s) - NISN: ${nisn || 'missing'}, Name: ${name || 'missing'}, Class: ${studentClass || 'missing'}` 
                });
            }

            validRows.push([nisn, name, studentClass]);
        }

        if (validRows.length === 0) {
            // Clean up uploaded file
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            console.log('No valid rows found');
            return res.status(400).json({ 
                message: 'No valid rows found in the Excel file' 
            });
        }
        
        console.log('Valid rows to be inserted:', validRows.length);
        
        // Now try to insert into database
        // Insert all rows and track completion
        let completedCount = 0;
        let errorOccurred = false;
        
        for (let i = 0; i < validRows.length; i++) {
            const row = validRows[i];
            const rowIndex = i;
            
            db.run(
                'INSERT INTO students (nisn, name, class) VALUES (?, ?, ?)',
                row,
                function(err) {
                    if (errorOccurred) {
                        // If an error already occurred, skip further processing
                        completedCount++;
                        return;
                    }
                    
                    if (err) {
                        errorOccurred = true;
                        
                        if (err.message.includes('UNIQUE constraint failed')) {
                            // Clean up uploaded file
                            if (fs.existsSync(req.file.path)) {
                                fs.unlinkSync(req.file.path);
                            }
                            
                            return res.status(400).json({ 
                                message: `Student with NISN ${row[0]} already exists` 
                            });
                        } else {
                            // Clean up uploaded file
                            if (fs.existsSync(req.file.path)) {
                                fs.unlinkSync(req.file.path);
                            }
                            
                            console.error('Database error:', err);
                            return res.status(500).json({ 
                                message: `Database error: ${err.message}` 
                            });
                        }
                    } else {
                        completedCount++;
                        
                        // If all operations are complete
                        if (completedCount === validRows.length && !errorOccurred) {
                            // Clean up uploaded file
                            if (fs.existsSync(req.file.path)) {
                                fs.unlinkSync(req.file.path);
                            }
                            
                            console.log('All students imported successfully');
                            res.json({
                                message: 'Students imported successfully',
                                count: completedCount
                            });
                        }
                    }
                }
            );
        }
        
        // Handle case where no valid rows exist
        if (validRows.length === 0) {
            // Clean up uploaded file
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            
            console.log('No valid rows to process');
            res.json({
                message: 'Students imported successfully',
                count: 0
            });
        }
    } catch (error) {
        // Clean up uploaded file in case of error
        if (req.file && req.file.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        
        console.error('Error importing students:', error);
        console.error('Error details:', error.message, error.stack);
        res.status(500).json({ message: 'Error processing Excel file', error: error.message });
    }
});

// Get voting statistics (protected)
router.get('/stats', authenticateToken, (req, res) => {
    // Total students
    db.get('SELECT COUNT(*) as total FROM students', [], (err, totalRow) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }

        // Students who voted
        db.get('SELECT COUNT(*) as voted FROM students WHERE has_voted = 1', [], (err, votedRow) => {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }

            // Vote count per candidate
            db.all(`
                SELECT 
                    c.id, 
                    c.name, 
                    c.vice_name, 
                    COUNT(v.candidate_id) as vote_count
                FROM candidates c
                LEFT JOIN votes v ON c.id = v.candidate_id
                GROUP BY c.id, c.name, c.vice_name
                ORDER BY vote_count DESC
            `, [], (err, candidateVotes) => {
                if (err) {
                    return res.status(500).json({ message: 'Database error' });
                }

                res.json({
                    total_students: totalRow.total,
                    voted_students: votedRow.voted,
                    participation_rate: totalRow.total > 0 ? (votedRow.voted / totalRow.total * 100).toFixed(2) : 0,
                    candidate_votes: candidateVotes
                });
            });
        });
    });
});

// Download students template (protected)
router.get('/download-students-template', authenticateToken, (req, res) => {
    const templatePath = path.join(__dirname, '..', 'template', 'students-template.xlsx');
    
    // Check if file exists
    if (!fs.existsSync(templatePath)) {
        return res.status(404).json({ message: 'Template file not found' });
    }
    
    // Set headers for file download
    res.download(templatePath, 'students-template.xlsx', (err) => {
        if (err) {
            console.error('Error downloading template:', err);
            res.status(500).json({ message: 'Error downloading template' });
        }
    });
});

// Reset voting status for all students (protected)
router.put('/reset-votes', authenticateToken, (req, res) => {
    db.run('UPDATE students SET has_voted = 0', [], function(err) {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json({ message: 'All voting statuses reset successfully', affected_rows: this.changes });
    });
});

// Change admin password (protected)
router.put('/change-password', authenticateToken, (req, res) => {
    const { currentPassword, newPassword } = req.body;
    
    // Validate input
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Current password and new password are required' });
    }

    // Check if new password is at least 6 characters
    if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters long' });
    }

    // Get the admin from database using the ID from the token
    db.get('SELECT * FROM admins WHERE id = ?', [req.user.id], (err, admin) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }

        if (!admin) {
            return res.status(404).json({ message: 'Admin not found' });
        }

        // Compare the provided current password with the stored password
        bcrypt.compare(currentPassword, admin.password, (err, isMatch) => {
            if (err) {
                return res.status(500).json({ message: 'Error comparing passwords' });
            }

            if (!isMatch) {
                return res.status(400).json({ message: 'Current password is incorrect' });
            }

            // Hash the new password
            bcrypt.hash(newPassword, 10, (err, hashedPassword) => {
                if (err) {
                    return res.status(500).json({ message: 'Error hashing new password' });
                }

                // Update the password in database
                db.run('UPDATE admins SET password = ? WHERE id = ?', [hashedPassword, req.user.id], function(err) {
                    if (err) {
                        return res.status(500).json({ message: 'Database error' });
                    }

                    if (this.changes === 0) {
                        return res.status(404).json({ message: 'Admin not found' });
                    }

                    res.json({ message: 'Password changed successfully' });
                });
            });
        });
    });
});

module.exports = router;