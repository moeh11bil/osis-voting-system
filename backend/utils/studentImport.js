const csv = require('csv-parser');
const fs = require('fs');
const db = require('../config/database');

// Function to import students from CSV file
const importStudentsFromCSV = (filePath) => {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => {
                // Insert students into database
                let insertedCount = 0;
                let errorCount = 0;
                
                results.forEach((row, index) => {
                    const { nisn, name, class: studentClass } = row;
                    
                    if (!nisn || !name || !studentClass) {
                        console.error(`Row ${index + 1} missing required fields:`, row);
                        errorCount++;
                        return;
                    }
                    
                    db.run(
                        'INSERT OR IGNORE INTO students (nisn, name, class) VALUES (?, ?, ?)',
                        [nisn.trim(), name.trim(), studentClass.trim()],
                        function(err) {
                            if (err) {
                                console.error(`Error inserting row ${index + 1}:`, err);
                                errorCount++;
                            } else if (this.changes > 0) {
                                insertedCount++;
                            }
                        }
                    );
                });
                
                setTimeout(() => {
                    resolve({ inserted: insertedCount, errors: errorCount, total: results.length });
                }, 1000); // Wait for all inserts to complete
            })
            .on('error', (error) => {
                reject(error);
            });
    });
};

module.exports = {
    importStudentsFromCSV
};