require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Scrap = require("./models/Scrap");

const app = express();

// Middlewares
// Allow requests specifically from your React Vite app
app.use(cors({
    origin: 'http://localhost:5173', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());

// Database Connection
const MONGODB_URI = process.env.MONGO_URI;
mongoose.connect(MONGODB_URI)
    .then(() => console.log("✅ MongoDB Connected Successfully"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));

// ================= ROUTES =================

// Register User
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "Email is already registered" });
        }

        // Hash the password securely
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Save new user
        const user = new User({ name, email, password: hashedPassword });
        await user.save();

        res.json({ success: true, message: "Registration successful! You can now log in." });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ success: false, message: "Server error during registration" });
    }
});

// Login User
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "Invalid credentials" });
        }

        // Send back user data (excluding password)
        res.json({ 
            success: true, 
            message: "Login successful", 
            user: { id: user._id, name: user.name, email: user.email } 
        });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ success: false, message: "Server error during login" });
    }
});

// Submit Scrap
app.post("/scrap", async (req, res) => {
    try {
        const { userEmail, material, weight, address } = req.body;
        
        if (!userEmail || !material || !weight || !address) {
            return res.status(400).json({ success: false, message: "All fields are required" });
        }

        const scrap = new Scrap({ userEmail, material, weight, address });
        await scrap.save();

        res.json({ success: true, message: "Scrap submitted successfully!" });
    } catch (error) {
        console.error("Scrap Error:", error);
        res.status(500).json({ success: false, message: "Failed to save scrap record" });
    }
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Backend Server running on http://localhost:${PORT}`);
});