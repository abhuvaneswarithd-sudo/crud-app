const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'data', 'students.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // FIXED: Serve static files from current directory

// Helper functions for JSON DB
async function loadData() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

async function saveData(data) {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// Validation Helper
function validateStudent(data) {
    const errors = [];
    if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 2) errors.push('Name must be at least 2 characters');
    else if (!/^[a-zA-Z\s]+$/.test(data.name)) errors.push('Name can only contain alphabets');
    
    if (!data.rollNumber || typeof data.rollNumber !== 'string' || !/^[A-Z]{2,3}\d{3,5}$/.test(data.rollNumber)) errors.push('Invalid Roll Number format');
    
    if (!data.email || typeof data.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push('Invalid email address');
    
    if (!data.company || typeof data.company !== 'string' || data.company.trim().length < 2) errors.push('Company name is required and must be at least 2 characters');
    
    if (data.package === undefined || data.package === null || isNaN(data.package) || data.package < 0 || data.package > 200) errors.push('Invalid package amount. Must be between 0 and 200.');
    
    const validStatuses = ['Placed', 'Pending', 'Rejected'];
    if (!data.status || !validStatuses.includes(data.status)) errors.push('Invalid status. Must be Placed, Pending, or Rejected.');

    return errors;
}

// Routes

// Create Student
app.post('/api/students', async (req, res) => {
    try {
        const students = await loadData();
        const errors = validateStudent(req.body);

        // Check uniqueness
        if (students.find(s => s.rollNumber === req.body.rollNumber)) {
            errors.push(`Roll number "${req.body.rollNumber}" is already in use.`);
        }
        if (students.find(s => s.email === req.body.email)) {
            errors.push(`Email "${req.body.email}" is already in use.`);
        }

        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation failed', errors });
        }

        const newStudent = {
            ...req.body,
            _id: Date.now().toString(),
            createdAt: new Date()
        };

        students.push(newStudent);
        await saveData(students);
        res.status(201).json(newStudent);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get All Students
app.get('/api/students', async (req, res) => {
    try {
        const students = await loadData();
        res.json(students.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Update Student
app.put('/api/students/:id', async (req, res) => {
    try {
        let students = await loadData();
        const index = students.findIndex(s => s._id === req.params.id);
        
        if (index === -1) return res.status(404).json({ message: 'Student not found' });

        const errors = validateStudent(req.body);

        // Check uniqueness for PUT (excluding current student)
        if (students.find(s => s.rollNumber === req.body.rollNumber && s._id !== req.params.id)) {
            errors.push(`Roll number "${req.body.rollNumber}" is already in use.`);
        }
        if (students.find(s => s.email === req.body.email && s._id !== req.params.id)) {
            errors.push(`Email "${req.body.email}" is already in use.`);
        }

        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation failed', errors });
        }

        students[index] = { ...students[index], ...req.body, updatedAt: new Date() };
        await saveData(students);
        res.json(students[index]);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete Student
app.delete('/api/students/:id', async (req, res) => {
    try {
        let students = await loadData();
        const initialLength = students.length;
        students = students.filter(s => s._id !== req.params.id);
        
        if (students.length === initialLength) {
            return res.status(404).json({ message: 'Student not found' });
        }

        await saveData(students);
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Using local JSON database at ${DATA_FILE}`);
});