const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
// Contact Schema
const contactSchema = new mongoose.Schema({
  name: String,
  email: String,
  message: String,
  date: {
    type: Date,
    default: Date.now
  }
});

// Contact Model
const Contact = mongoose.model("Contact", contactSchema);
require("dotenv").config();

const app = express();
const PORT = 3000;

app.use(express.static("public"));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "strict",
        secure: false,
        maxAge: 60 * 60 * 1000
    }
}));

// Contact Form API
app.post("/api/contact", async (req, res) => {
  try {
    const newContact = new Contact({
      name: req.body.name,
      email: req.body.email,
      message: req.body.message
    });

    await newContact.save();

    res.status(201).json({
      success: true,
      message: "Message saved successfully!"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error saving message"
    });
  }
});

app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;

    if (password === process.env.ADMIN_PASSWORD) {
        req.session.isAdmin = true;

        return res.json({
            success: true,
            message: "Login successful!"
        });
    }

    res.status(401).json({
        success: false,
        message: "Incorrect password!"
    });
});

function isAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) {
        return next();
    }

    return res.status(401).send("Unauthorized! Please login first.");
}

app.get("/dashboard", isAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, "dashboard.html"));
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });

// Test API
app.get("/api/status", (req, res) => {
  res.json({
    message: "Hello Ayush!",
    status: "Backend is working",
    database: mongoose.connection.readyState === 1
      ? "Connected"
      : "Disconnected"
  });
});

app.get("/api/admin/messages", isAdmin, async (req, res) => {
    try {
        const messages = await Contact.find().sort({ date: -1 });

        res.json({
            success: true,
            messages: messages
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch messages"
        });
    }
});

app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            success: true,
            message: "Logged out successfully!"
        });
    });
});

app.delete("/api/admin/messages/:id", isAdmin, async (req, res) => {
    try {
        const deletedMessage = await Contact.findByIdAndDelete(req.params.id);

        if (!deletedMessage) {
            return res.status(404).json({
                success: false,
                message: "Message not found"
            });
        }

        res.json({
            success: true,
            message: "Message deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to delete message"
        });
    }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});