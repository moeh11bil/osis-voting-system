const csv = require('csv-parser');
const fs = require('fs');
const { Student } = require('../models');

// Function to import students from CSV file
const importStudentsFromCSV = async (filePath) => {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', async () => {
                let insertedCount = 0;
                let errorCount = 0;

                for (const row of results) {
                    const { nisn, name, class: studentClass } = row;

                    if (!nisn || !name || !studentClass) {
                        console.error('Row missing required fields:', row);
                        errorCount++;
                        continue;
                    }

                    try {
                        const [student, created] = await Student.findOrCreate({
                            where: { nisn: nisn.trim() },
                            defaults: {
                                name: name.trim(),
                                class: studentClass.trim()
                            }
                        });

                        if (created) {
                            insertedCount++;
                        }
                    } catch (err) {
                        console.error('Error inserting student:', err);
                        errorCount++;
                    }
                }

                resolve({ inserted: insertedCount, errors: errorCount, total: results.length });
            })
            .on('error', (error) => {
                reject(error);
            });
    });
};

module.exports = {
    importStudentsFromCSV
};