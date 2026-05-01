const express = require('express');
const { Student, Candidate, Vote, sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

const router = express.Router();

// Get public results
router.get('/results', async (req, res) => {
    try {
        // Total students
        const total = await Student.count();

        // Students who voted
        const voted = await Student.count({ where: { has_voted: true } });

        // Vote count per candidate with names using raw query for aggregation
        const candidateVotes = await sequelize.query(`
            SELECT 
                c.id,
                c.name,
                c.vice_name,
                c.vision,
                c.mission,
                c.photo_url,
                COUNT(v.candidate_id) as vote_count
            FROM Candidates c
            LEFT JOIN Votes v ON c.id = v.candidate_id
            GROUP BY c.id, c.name, c.vice_name, c.vision, c.mission, c.photo_url
            ORDER BY vote_count DESC
        `, { type: QueryTypes.SELECT });

        res.json({
            total_students: total,
            voted_students: voted,
            participation_rate: total > 0 ? ((voted / total) * 100).toFixed(2) : 0,
            candidates: candidateVotes
        });
    } catch (err) {
        console.error('Database error:', err);
        res.status(500).json({ message: 'Database error' });
    }
});

module.exports = router;