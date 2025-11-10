const express = require('express');
const db = require('../config/database');

const router = express.Router();

// Verify student and check voting eligibility
router.post('/verify', (req, res) => {
    const { nisn } = req.body;

    if (!nisn) {
        return res.status(400).json({ message: 'NISN is required' });
    }

    // Check if student exists and hasn't voted yet
    db.get(`
        SELECT id, name, class, has_voted 
        FROM students 
        WHERE nisn = ?
    `, [nisn], (err, student) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        if (student.has_voted === 1) {
            return res.status(400).json({ message: 'Student has already voted' });
        }

        // If student is valid and hasn't voted, return success
        res.json({ 
            success: true, 
            message: 'Student verified successfully',
            student: {
                id: student.id,
                name: student.name,
                class: student.class
            }
        });
    });
});

// Submit vote
router.post('/vote', (req, res) => {
    const { nisn, candidateId } = req.body;

    if (!nisn || !candidateId) {
        return res.status(400).json({ message: 'NISN and candidate ID are required' });
    }

    // Use database transaction to ensure atomicity
    db.serialize(() => {
        // Begin transaction
        db.run('BEGIN TRANSACTION', (err) => {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }

            // First, verify student and check voting status
            db.get(`
                SELECT id, has_voted 
                FROM students 
                WHERE nisn = ?
            `, [nisn], (err, student) => {
                if (err) {
                    db.run('ROLLBACK', () => {
                        res.status(500).json({ message: 'Database error' });
                    });
                    return;
                }

                if (!student) {
                    db.run('ROLLBACK', () => {
                        res.status(404).json({ message: 'Student not found' });
                    });
                    return;
                }

                if (student.has_voted === 1) {
                    db.run('ROLLBACK', () => {
                        res.status(400).json({ message: 'Student has already voted' });
                    });
                    return;
                }

                // Insert vote
                db.run(
                    'INSERT INTO votes (student_id, candidate_id) VALUES (?, ?)',
                    [student.id, candidateId],
                    function(err) {
                        if (err) {
                            db.run('ROLLBACK', () => {
                                res.status(500).json({ message: 'Database error inserting vote' });
                            });
                            return;
                        }

                        // Update student voting status
                        db.run(
                            'UPDATE students SET has_voted = 1 WHERE id = ?',
                            [student.id],
                            function(err) {
                                if (err) {
                                    db.run('ROLLBACK', () => {
                                        res.status(500).json({ message: 'Database error updating student' });
                                    });
                                    return;
                                }

                                // Commit transaction
                                db.run('COMMIT', (err) => {
                                    if (err) {
                                        return res.status(500).json({ message: 'Database error committing transaction' });
                                    }
                                    res.json({ message: 'Vote recorded successfully' });
                                });
                            }
                        );
                    }
                );
            });
        });
    });
});

module.exports = router;