const express = require('express');
const db = require('../config/database');

const router = express.Router();

// Get public results
router.get('/results', (req, res) => {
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

            // Vote count per candidate with names
            db.all(`
                SELECT 
                    c.id,
                    c.name,
                    c.vice_name,
                    c.vision,
                    c.mission,
                    c.photo_url,
                    COUNT(v.candidate_id) as vote_count
                FROM candidates c
                LEFT JOIN votes v ON c.id = v.candidate_id
                GROUP BY c.id, c.name, c.vice_name, c.vision, c.mission, c.photo_url
                ORDER BY vote_count DESC
            `, [], (err, candidateVotes) => {
                if (err) {
                    return res.status(500).json({ message: 'Database error' });
                }

                res.json({
                    total_students: totalRow.total,
                    voted_students: votedRow.voted,
                    participation_rate: totalRow.total > 0 ? (votedRow.voted / totalRow.total * 100).toFixed(2) : 0,
                    candidates: candidateVotes
                });
            });
        });
    });
});

module.exports = router;