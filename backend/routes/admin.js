const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { generateToken, verifyToken } = require('../utils/auth');
const { Admin, Candidate, Student, Vote, sequelize } = require('../models');
const { Op, QueryTypes } = require('sequelize');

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
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'candidate-' + uniqueSuffix + ext);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const excelFileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    if (allowedTypes.includes(file.mimetype) || file.originalname.endsWith('.xls') || file.originalname.endsWith('.xlsx')) {
        cb(null, true);
    } else {
        cb(new Error('Only Excel files are allowed!'), false);
    }
};

const excelUpload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: excelFileFilter
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: fileFilter
});

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Access token required' });

    const user = verifyToken(token);
    if (!user) return res.status(403).json({ message: 'Invalid or expired token' });

    req.user = user;
    next();
};

// Admin login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Username and password required' });

    try {
        const admin = await Admin.findOne({ where: { username } });
        if (!admin) return res.status(401).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

        const token = generateToken(admin.id);
        res.json({ message: 'Login successful', token, admin: { id: admin.id, username: admin.username } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Database error' });
    }
});

// Get all candidates
router.get('/candidates', authenticateToken, async (req, res) => {
    try {
        const candidates = await Candidate.findAll({ order: [['id', 'ASC']] });
        res.json(candidates);
    } catch (err) {
        res.status(500).json({ message: 'Database error' });
    }
});

// Create candidate
router.post('/candidates', authenticateToken, upload.single('photo'), async (req, res) => {
    const { name, vice_name, vision, mission } = req.body;
    const photoPath = req.file ? `/uploads/candidates/${req.file.filename}` : null;
    if (!name || !vice_name || !vision || !mission) return res.status(400).json({ message: 'All fields required' });

    try {
        const candidate = await Candidate.create({ name, vice_name, vision, mission, photo_url: photoPath });
        res.json({ message: 'Candidate created successfully', id: candidate.id });
    } catch (err) {
        res.status(500).json({ message: 'Database error' });
    }
});

// Update candidate
router.put('/candidates/:id', authenticateToken, upload.single('photo'), async (req, res) => {
    const { id } = req.params;
    const { name, vice_name, vision, mission } = req.body;
    const photoPath = req.file ? `/uploads/candidates/${req.file.filename}` : null;
    if (!name || !vice_name || !vision || !mission) return res.status(400).json({ message: 'All fields required' });

    try {
        const candidate = await Candidate.findByPk(id);
        if (!candidate) return res.status(404).json({ message: 'Candidate not found' });

        if (photoPath && candidate.photo_url) {
            const oldPath = path.join(__dirname, '..', candidate.photo_url);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }

        await candidate.update({ name, vice_name, vision, mission, photo_url: photoPath || candidate.photo_url });
        res.json({ message: 'Candidate updated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Database error' });
    }
});

// Delete candidate
router.delete('/candidates/:id', authenticateToken, async (req, res) => {
    try {
        const candidate = await Candidate.findByPk(req.params.id);
        if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
        if (candidate.photo_url) {
            const pathP = path.join(__dirname, '..', candidate.photo_url);
            if (fs.existsSync(pathP)) fs.unlinkSync(pathP);
        }
        await candidate.destroy();
        res.json({ message: 'Candidate deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Database error' });
    }
});

// Student routes
router.get('/students', authenticateToken, async (req, res) => {
    try {
        const students = await Student.findAll({ order: [['name', 'ASC']] });
        res.json(students);
    } catch (err) {
        res.status(500).json({ message: 'Database error' });
    }
});

router.post('/students', authenticateToken, async (req, res) => {
    const { nisn, name, class: studentClass } = req.body;
    try {
        const student = await Student.create({ nisn, name, class: studentClass });
        res.json({ message: 'Student created successfully', id: student.id });
    } catch (err) {
        res.status(500).json({ message: 'Database error' });
    }
});

router.put('/students/:id', authenticateToken, async (req, res) => {
    try {
        const student = await Student.findByPk(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found' });
        await student.update(req.body);
        res.json({ message: 'Student updated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Database error' });
    }
});

router.delete('/students/:id', authenticateToken, async (req, res) => {
    try {
        const student = await Student.findByPk(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found' });
        if (student.has_voted) return res.status(400).json({ message: 'Cannot delete voted student' });
        await student.destroy();
        res.json({ message: 'Student deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Database error' });
    }
});

// Import students
router.post('/import-students', authenticateToken, excelUpload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const XLSX = require('xlsx');
    try {
        const workbook = XLSX.readFile(req.file.path);
        const data = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
        await Student.bulkCreate(data.map(r => ({ nisn: r.NISN, name: r.Name, class: r.Class })));
        fs.unlinkSync(req.file.path);
        res.json({ message: 'Imported successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Import failed' });
    }
});

// Stats, Reset, Password
router.get('/stats', authenticateToken, async (req, res) => {
    try {
        const total = await Student.count();
        const voted = await Student.count({ where: { has_voted: true } });
        const candidateVotes = await sequelize.query(`
            SELECT c.id, c.name, c.vice_name, COUNT(v.candidate_id) as vote_count
            FROM Candidates c LEFT JOIN Votes v ON c.id = v.candidate_id
            GROUP BY c.id, c.name, c.vice_name
        `, { type: QueryTypes.SELECT });
        res.json({ total_students: total, voted_students: voted, participation_rate: (total > 0 ? (voted / total * 100).toFixed(2) : 0), candidate_votes: candidateVotes });
    } catch (err) { res.status(500).json({ message: 'Database error' }); }
});

router.put('/reset-votes', authenticateToken, async (req, res) => {
    try {
        await Student.update({ has_voted: false }, { where: {} });
        await Vote.destroy({ where: {}, truncate: true });
        res.json({ message: 'Votes reset successfully' });
    } catch (err) { res.status(500).json({ message: 'Database error' }); }
});

router.put('/change-password', authenticateToken, async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    try {
        const admin = await Admin.findByPk(req.user.id);
        if (!(await bcrypt.compare(currentPassword, admin.password))) return res.status(400).json({ message: 'Wrong password' });
        admin.password = await bcrypt.hash(newPassword, 10);
        await admin.save();
        res.json({ message: 'Password updated' });
    } catch (err) { res.status(500).json({ message: 'Database error' }); }
});

module.exports = router;