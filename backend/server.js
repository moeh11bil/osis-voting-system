const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const { sequelize, Admin } = require('./models');
const bcrypt = require('bcryptjs');

const adminRoutes = require('./routes/admin');
const votingRoutes = require('./routes/voting');
const resultsRoutes = require('./routes/results');

const app = express();
const PORT = process.env.PORT || 5000;

// Sync database and seed default admin
sequelize.sync().then(async () => {
    console.log('Database synced.');
    const adminExists = await Admin.findOne({ where: { username: 'admin' } });
    if (!adminExists) {
        await Admin.create({
            username: 'admin',
            password: await bcrypt.hash('admin123', 10)
        });
        console.log('Default admin created.');
    }
});

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files (including uploaded images and templates)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/template', express.static(path.join(__dirname, 'template')));

// Routes
app.use('/api/admin', adminRoutes);
app.use('/api/voting', votingRoutes);
app.use('/api/results', resultsRoutes);

// Basic route
app.get('/', (req, res) => {
    res.json({ message: 'OSIS Voting API is running!' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});