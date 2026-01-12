// server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const bodyParser = require("body-parser");
const path = require("path");
const { SocketAddress } = require("net");

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static('uploads'));

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.log("MongoDB Connection Error:", err));

// Multer Configuration for File Upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Mongoose Schema
const studentSchema = new mongoose.Schema({
  name: String,
  sirName: String,
  email: String,
  address: String,
  phone: String,
  ageGroup: String,
  gender: String,
  courses: [String],
  qualification: String,
  learningMode: String,
  comments: String,
  document: String,

  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Student = mongoose.model("Student", studentSchema);

// POST Route - Register Student
app.post("/register", upload.single("document"), async (req, res) => {
  try {
    const {
      name,
      sirName,
      email,
      address,
      phone,
      ageGroup,
      gender,
      qualification,
      learningMode,
      comments
    } = req.body;

    // Handle courses array
    const courses = req.body["courses[]"] || req.body.courses;

    // Get uploaded file path
    const documentPath = req.file ? req.file.path : "";

    // Create new student document
    const student = new Student({
      name,
      sirName,
      email,
      address,
      phone,
      ageGroup,
      gender,
      courses: Array.isArray(courses) ? courses : [courses],
      qualification,
      learningMode,
      comments,
      document: documentPath
    });

    // Save to database
    await student.save();

    res.status(201).json({
      message: "Student Registered Successfully",
      student: student
    });
  } catch (err) {
    console.error("Registration Error:", err);
    res.status(500).json({
      message: "Error registering student",
      error: err.message
    });
  }
});

// GET Route - Fetch All Students (Optional - for viewing data)
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.status(200).json(students);
  } catch (err) {
    console.error("Fetch Error:", err);
    res.status(500).json({
      message: "Error fetching students",
      error: err.message
    });
  }
});

// Start Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});