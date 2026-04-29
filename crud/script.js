const API_URL = '/api/students';
const studentForm = document.getElementById('student-form');
const studentList = document.getElementById('student-list');
const totalCount = document.getElementById('total-count');
const messageContainer = document.getElementById('message-container');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');

let isEditing = false;

// Initialize
document.addEventListener('DOMContentLoaded', fetchStudents);

// Fetch Students
async function fetchStudents() {
    try {
        const res = await fetch(API_URL);
        const students = await res.json();
        renderStudents(students);
    } catch (error) {
        showMessage('Failed to fetch students. Is the server running?', 'error');
    }
}

// Render Students
function renderStudents(students) {
    studentList.innerHTML = '';
    totalCount.textContent = students.length;

    students.forEach(student => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${student.name}</td>
            <td>${student.rollNumber}</td>
            <td>${student.email}</td>
            <td>${student.company}</td>
            <td>${student.package} LPA</td>
            <td><span class="status-badge status-${student.status}">${student.status}</span></td>
            <td class="actions-cell">
                <button class="btn-icon" onclick="editStudent('${student._id}')" title="Edit">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="btn-icon btn-delete" onclick="deleteStudent('${student._id}')" title="Delete">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            </td>
        `;
        studentList.appendChild(tr);
    });
}

// Submit Form (Create/Update)
studentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const studentId = document.getElementById('student-id').value;
    const studentData = {
        name: document.getElementById('name').value,
        rollNumber: document.getElementById('rollNumber').value,
        email: document.getElementById('email').value,
        company: document.getElementById('company').value,
        package: parseFloat(document.getElementById('package').value),
        status: document.getElementById('status').value
    };

    try {
        const url = isEditing ? `${API_URL}/${studentId}` : API_URL;
        const method = isEditing ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(studentData)
        });

        const data = await res.json();

        if (res.ok) {
            showMessage(isEditing ? 'Record updated successfully' : 'Record added successfully', 'success');
            resetForm();
            fetchStudents();
        } else {
            // Detailed error handling from server validation
            if (data.errors && Array.isArray(data.errors)) {
                const errorHtml = `
                    <strong>${data.message || 'Validation Error'}</strong>
                    <ul>
                        ${data.errors.map(err => `<li>${err}</li>`).join('')}
                    </ul>
                `;
                showMessage(errorHtml, 'error');
            } else {
                showMessage(data.message || 'An error occurred', 'error');
            }
        }
    } catch (error) {
        showMessage('Network error. Is the server running?', 'error');
    }
});

// Edit Student
async function editStudent(id) {
    try {
        const res = await fetch(API_URL);
        const students = await res.json();
        const student = students.find(s => s._id === id);

        if (student) {
            document.getElementById('student-id').value = student._id;
            document.getElementById('name').value = student.name;
            document.getElementById('rollNumber').value = student.rollNumber;
            document.getElementById('email').value = student.email;
            document.getElementById('company').value = student.company;
            document.getElementById('package').value = student.package;
            document.getElementById('status').value = student.status;

            isEditing = true;
            formTitle.textContent = 'Edit';
            submitBtn.textContent = 'Update Record';
            cancelBtn.classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } catch (error) {
        showMessage('Error loading student data', 'error');
    }
}

// Delete Student
async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showMessage('Record deleted successfully', 'success');
            fetchStudents();
        } else {
            showMessage('Failed to delete record', 'error');
        }
    } catch (error) {
        showMessage('Network error', 'error');
    }
}

// Show Messages
function showMessage(text, type) {
    messageContainer.innerHTML = `<div class="message message-${type}">${text}</div>`;
    
    // Auto-remove success messages, keep error messages for visibility
    if (type === 'success') {
        setTimeout(() => {
            if (messageContainer.querySelector(`.message-${type}`)) {
                messageContainer.innerHTML = '';
            }
        }, 5000);
    }
}

// Reset Form
function resetForm() {
    studentForm.reset();
    document.getElementById('student-id').value = '';
    isEditing = false;
    formTitle.textContent = 'Add New';
    submitBtn.textContent = 'Save Record';
    cancelBtn.classList.add('hidden');
}

cancelBtn.addEventListener('click', resetForm);