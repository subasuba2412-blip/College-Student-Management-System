
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dns = require("dns");

require("dotenv").config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();

app.use(cors());
app.use(express.json());

const Student = require("./models/Student");

// Test API
app.get("/", (req, res) => {
    res.send("College Student Management API is Running!");
});

// Add Student
app.post("/api/students", async (req, res) => {
    try {
        const student = new Student(req.body);
        await student.save();

        res.status(201).json({
            message: "Student Registered Successfully!",
            student
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Get All Students
app.get("/api/students", async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Update Student
app.put("/api/students/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student Not Found"
            });
        }

        res.json(student);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Delete Student
app.delete("/api/students/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(
            req.params.id
        );

        if (!student) {
            return res.status(404).json({
                message: "Student Not Found"
            });
        }

        res.json({
            message: "Student Deleted Successfully!"
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Connect MongoDB and Start Server
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(5000, () => {
            console.log("Server running on http://localhost:5000");
        });
    })
    .catch(error => {
        console.log("MongoDB Connection Failed:", error.message);
    });
