const express = require('express');
const { Student, Vote, sequelize } = require('../models');

const router = express.Router();

// Verify student and check voting eligibility
router.post('/verify', async (req, res) => {
    const { nisn } = req.body;

    if (!nisn) {
        return res.status(400).json({ message: 'NISN is required' });
    }

    try {
        const student = await Student.findOne({ where: { nisn } });

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        if (student.has_voted) {
            return res.status(400).json({ message: 'Student has already voted' });
        }

        res.json({ 
            success: true, 
            message: 'Student verified successfully',
            student: {
                id: student.id,
                name: student.name,
                class: student.class
            }
        });
    } catch (err) {
        console.error('Database error:', err);
        res.status(500).json({ message: 'Database error' });
    }
});

// Submit vote
router.post('/vote', async (req, res) => {
    const { nisn, candidateId } = req.body;

    if (!nisn || !candidateId) {
        return res.status(400).json({ message: 'NISN and candidate ID are required' });
    }

    const t = await sequelize.transaction();

    try {
        const student = await Student.findOne({ where: { nisn }, transaction: t });

        if (!student) {
            await t.rollback();
            return res.status(404).json({ message: 'Student not found' });
        }

        if (student.has_voted) {
            await t.rollback();
            return res.status(400).json({ message: 'Student has already voted' });
        }

        await Vote.create({
            student_id: student.id,
            candidate_id: candidateId
        }, { transaction: t });

        await student.update({ has_voted: true }, { transaction: t });

        await t.commit();
        res.json({ message: 'Vote recorded successfully' });
    } catch (err) {
        await t.rollback();
        console.error('Database error:', err);
        res.status(500).json({ message: 'Database error recording vote' });
    }
});

module.exports = router;