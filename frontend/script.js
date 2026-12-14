
const API_URL = "http://localhost:5000/api/students";

const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");

let students = [];
let editId = null;

// Fetch students from MongoDB
async function loadStudents() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Failed to fetch students");

        students = await response.json();
        displayStudents();
    } catch (error) {
        console.error(error);
        alert("Unable to load students. Check backend server.");
    }
}

// Display students
function displayStudents(data = students) {
    studentTable.innerHTML = "";

    data.forEach(student => {
        const row = document.createElement("tr");

        [
            student.studentId,
            student.name,
            student.email,
            student.phone,
            student.department,
            student.year,
            student.gender
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value || "-";
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.onclick = () => editStudent(student._id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.style.background = "#dc2626";
        deleteButton.onclick = () => deleteStudent(student._id);

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);
        studentTable.appendChild(row);
    });

    document.getElementById("totalStudents").textContent = students.length;
    document.getElementById("activeStudents").textContent = students.length;
}

// Register or update student
studentForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    const student = {
        studentId: document.getElementById("studentId").value.trim(),
        name: document.getElementById("studentName").value.trim(),
        email: document.getElementById("studentEmail").value.trim(),
        phone: document.getElementById("studentPhone").value.trim(),
        department: document.getElementById("studentDepartment").value,
        year: document.getElementById("studentYear").value,
        gender: document.getElementById("studentGender").value,
        dob: document.getElementById("studentDOB").value,
        address: document.getElementById("studentAddress").value.trim()
    };

    try {
        const url = editId ? `${API_URL}/${editId}` : API_URL;

        const response = await fetch(url, {
            method: editId ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(student)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to save student");
        }

        alert(editId ? "Student updated successfully!" : "Student registered successfully!");

        editId = null;
        studentForm.reset();
        studentForm.querySelector("button").textContent = "Register Student";

        await loadStudents();

    } catch (error) {
        alert(error.message);
    }
});

// Edit student
async function editStudent(id) {
    const student = students.find(s => s._id === id);
    if (!student) return;

    editId = id;

    document.getElementById("studentId").value = student.studentId;
    document.getElementById("studentName").value = student.name;
    document.getElementById("studentEmail").value = student.email;
    document.getElementById("studentPhone").value = student.phone;
    document.getElementById("studentDepartment").value = student.department;
    document.getElementById("studentYear").value = student.year;
    document.getElementById("studentGender").value = student.gender;
    document.getElementById("studentDOB").value = student.dob ? student.dob.slice(0, 10) : "";
    document.getElementById("studentAddress").value = student.address || "";

    studentForm.querySelector("button").textContent = "Update Student";

    document.getElementById("add-student").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete student
async function deleteStudent(id) {
    if (!confirm("Do you want to delete this student?")) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        alert("Student deleted successfully!");
        await loadStudents();

    } catch (error) {
        alert(error.message);
    }
}

// Search students
searchInput.addEventListener("input", function() {
    const keyword = this.value.toLowerCase();

    const filtered = students.filter(s =>
        [s.studentId, s.name, s.email, s.department, s.year]
        .some(value => value.toLowerCase().includes(keyword))
    );

    displayStudents(filtered);
});

// Load database records
loadStudents();
