const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Admin = sequelize.define('Admin', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false }
});

const Candidate = sequelize.define('Candidate', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    vice_name: { type: DataTypes.STRING, allowNull: false },
    vision: { type: DataTypes.TEXT, allowNull: false },
    mission: { type: DataTypes.TEXT, allowNull: false },
    photo_url: { type: DataTypes.STRING }
});

const Student = sequelize.define('Student', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nisn: { type: DataTypes.STRING, unique: true, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    class: { type: DataTypes.STRING, allowNull: false },
    has_voted: { type: DataTypes.BOOLEAN, defaultValue: false }
});

const Vote = sequelize.define('Vote', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true }
});

Student.hasMany(Vote, { foreignKey: 'student_id' });
Vote.belongsTo(Student, { foreignKey: 'student_id' });
Candidate.hasMany(Vote, { foreignKey: 'candidate_id' });
Vote.belongsTo(Candidate, { foreignKey: 'candidate_id' });

module.exports = { sequelize, Admin, Candidate, Student, Vote };
