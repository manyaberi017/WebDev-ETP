// ES6 Class for Student Records
class Student {
    constructor(name, roll, marks) {
        this.name = name;
        this.roll = roll;
        this.marks = marks;
    }

    total() {
        return this.marks.reduce((sum, mark) => sum + mark, 0);
    }

    percentage() {
        return (this.total() / 500) * 100;
    }

    grade() {
        let p = this.percentage();

        if (p >= 90) return "A+";
        if (p >= 80) return "A";
        if (p >= 70) return "B";
        if (p >= 60) return "C";
        if (p >= 50) return "D";
        if (p >= 33) return "E";
        return "F";
    }

    result() {
        return this.marks.every(mark => mark >= 33)
            ? "PASS" : "FAIL";
    }
}

let students = JSON.parse(localStorage.getItem("students")) || [];

students = students.map(s =>
    new Student(s.name, s.roll, s.marks)
);

let editRoll = null;

document.getElementById("studentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let name = document.getElementById("name").value.trim();
    let roll = document.getElementById("roll").value.trim();

    let marks = [
        Number(document.getElementById("english").value),
        Number(document.getElementById("math").value),
        Number(document.getElementById("science").value),
        Number(document.getElementById("social").value),
        Number(document.getElementById("computer").value)
    ];

    if (!name || !roll || marks.some(m =>
        !Number.isInteger(m) || m < 0 || m > 100)) {
        alert("Enter valid student details and marks (0-100).");
        return;
    }

    let duplicate = students.some(s =>
        s.roll === roll && s.roll !== editRoll
    );

    if (duplicate) {
        alert("Roll number already exists!");
        return;
    }

    let student = new Student(name, roll, marks);

    if (editRoll !== null) {
        let index = students.findIndex(s => s.roll === editRoll);
        if (index !== -1) {
            students[index] = student;
        }
    } else {
        students.push(student);
    }

    saveData();
    resetForm();
    displayStudents();
});

function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

function displayStudents() {

    students.sort((a, b) => b.total() - a.total());

    let table = document.getElementById("resultTable");
    table.innerHTML = "";

    students.forEach((s, index) => {

        let row = document.createElement("tr");
        row.className = s.result() === "PASS" ? "pass" : "fail";

        let cells = [
            index + 1,
            s.name,
            s.roll,
            ...s.marks,
            s.total(),
            s.percentage().toFixed(2) + "%",
            s.grade(),
            s.result()
        ];

        cells.forEach(value => {
            let td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);
        });

        let action = document.createElement("td");

        let editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit";
        editBtn.onclick = () => editStudent(s.roll);

        let deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete";
        deleteBtn.onclick = () => deleteStudent(s.roll);

        action.appendChild(editBtn);
        action.appendChild(deleteBtn);
        row.appendChild(action);

        table.appendChild(row);
    });

    updateSummary();
    saveData();
}

function updateSummary() {

    let count = students.length;

    let average = count === 0 ? 0 :
        students.reduce((sum, s) =>
            sum + s.percentage(), 0) / count;

    let passed = students.filter(s =>
        s.result() === "PASS").length;

    document.getElementById("count").textContent = count;
    document.getElementById("average").textContent =
        average.toFixed(2) + "%";

    document.getElementById("passed").textContent = passed;

    document.getElementById("topper").textContent =
        count > 0 ? students[0].name : "--";
}

function editStudent(roll) {

    let s = students.find(student => student.roll === roll);

    if (!s) return;

    document.getElementById("name").value = s.name;
    document.getElementById("roll").value = s.roll;

    let ids = ["english", "math", "science", "social", "computer"];

    ids.forEach((id, i) => {
        document.getElementById(id).value = s.marks[i];
    });

    editRoll = roll;

    document.getElementById("saveBtn").textContent = "Update Student";

    window.scrollTo(0, 0);
}

function deleteStudent(roll) {

    if (confirm("Are you sure you want to delete this student?")) {

        students = students.filter(s => s.roll !== roll);

        if (editRoll === roll) {
            resetForm();
        }

        saveData();
        displayStudents();
    }
}

function resetForm() {
    document.getElementById("studentForm").reset();

    editRoll = null;

    document.getElementById("saveBtn").textContent = "Add Student";
}

displayStudents();
