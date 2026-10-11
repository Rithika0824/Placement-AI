
require("dotenv").config()

const express = require("express")
const cors = require("cors")
const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

const User = require("./models/user")
const authenticateToken = require("./middleware/auth")

const app = express()
const PORT = 5000

const VALID_STATUSES = [
  "Applied",
  "Assessment",
  "Interview",
  "Selected",
  "Rejected"
]

app.use(cors())
app.use(express.json())

// ------------------------------
// APPLICATION MODEL
// ------------------------------

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      required: true,
      enum: VALID_STATUSES
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    }
  },
  { timestamps: true }
)

const Application = mongoose.model(
  "Application",
  applicationSchema
)

// ------------------------------
// HEALTH CHECK
// ------------------------------

app.get("/api/health", (req, res) => {
  res.json({
    message: "PlacementAI backend is running!"
  })
})

// ------------------------------
// SIGNUP
// ------------------------------

app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      password.length < 8
    ) {
      return res.status(400).json({
        message:
          "Enter a valid name and email, and a password of at least 8 characters."
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists."
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    })

    return res.status(201).json({
      message: "Account created successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists."
      })
    }

    console.error("Signup error:", error.message)

    return res.status(500).json({
      message: "Could not create account."
    })
  }
})

// ------------------------------
// LOGIN
// ------------------------------

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required."
      })
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Authentication is not configured."
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+password")

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password."
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    )

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password."
      })
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    )

    return res.json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    })
  } catch (error) {
    console.error("Login error:", error.message)

    return res.status(500).json({
      message: "Could not log in."
    })
  }
})

// ------------------------------
// GET: USER'S APPLICATIONS
// ------------------------------

app.get(
  "/api/applications",
  authenticateToken,
  async (req, res) => {
    try {
      const applications = await Application.find({
        userId: req.userId
      }).sort({ createdAt: -1 })

      return res.json(applications)
    } catch (error) {
      console.error("Could not fetch applications:", error.message)

      return res.status(500).json({
        message: "Could not load applications."
      })
    }
  }
)

// ------------------------------
// POST: CREATE APPLICATION
// ------------------------------

app.post(
  "/api/applications",
  authenticateToken,
  async (req, res) => {
    try {
      const { company, role, status } = req.body

      if (
        typeof company !== "string" ||
        !company.trim() ||
        typeof role !== "string" ||
        !role.trim() ||
        !VALID_STATUSES.includes(status)
      ) {
        return res.status(400).json({
          message:
            "Enter a company, role, and valid application status."
        })
      }

      const newApplication = await Application.create({
        company: company.trim(),
        role: role.trim(),
        status,
        userId: req.userId
      })

      return res.status(201).json(newApplication)
    } catch (error) {
      console.error("Could not save application:", error.message)

      return res.status(500).json({
        message: "Could not save application."
      })
    }
  }
)

// ------------------------------
// PATCH: UPDATE APPLICATION
// ------------------------------

app.patch(
  "/api/applications/:id",
  authenticateToken,
  async (req, res) => {
    try {
      const { id } = req.params
      const { company, role, status } = req.body

      const updates = {}

      if (company !== undefined) {
        if (
          typeof company !== "string" ||
          !company.trim()
        ) {
          return res.status(400).json({
            message: "Company cannot be empty."
          })
        }

        updates.company = company.trim()
      }

      if (role !== undefined) {
        if (
          typeof role !== "string" ||
          !role.trim()
        ) {
          return res.status(400).json({
            message: "Role cannot be empty."
          })
        }

        updates.role = role.trim()
      }

      if (status !== undefined) {
        if (!VALID_STATUSES.includes(status)) {
          return res.status(400).json({
            message: "Invalid application status."
          })
        }

        updates.status = status
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "Provide at least one field to update."
        })
      }

      const updatedApplication =
        await Application.findOneAndUpdate(
          {
            _id: id,
            userId: req.userId
          },
          { $set: updates },
          {
            new: true,
            runValidators: true
          }
        )

      if (!updatedApplication) {
        return res.status(404).json({
          message: "Application not found."
        })
      }

      return res.json(updatedApplication)
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(400).json({
          message: "Invalid application ID."
        })
      }

      console.error("Could not update application:", error.message)

      return res.status(500).json({
        message: "Could not update application."
      })
    }
  }
)

// ------------------------------
// DELETE: REMOVE APPLICATION
// ------------------------------

app.delete(
  "/api/applications/:id",
  authenticateToken,
  async (req, res) => {
    try {
      const { id } = req.params

      const deletedApplication =
        await Application.findOneAndDelete({
          _id: id,
          userId: req.userId
        })

      if (!deletedApplication) {
        return res.status(404).json({
          message: "Application not found."
        })
      }

      return res.json({
        message: "Application deleted successfully.",
        deletedApplication
      })
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(400).json({
          message: "Invalid application ID."
        })
      }

      console.error("Could not delete application:", error.message)

      return res.status(500).json({
        message: "Could not delete application."
      })
    }
  }
)

// ------------------------------
// START SERVER AFTER DB CONNECTS
// ------------------------------

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error(
        "MONGODB_URI is missing from the backend .env file."
      )
    }

    if (!process.env.JWT_SECRET) {
      throw new Error(
        "JWT_SECRET is missing from the backend .env file."
      )
    }

    await mongoose.connect(process.env.MONGODB_URI)

    console.log("Connected to MongoDB successfully!")

    app.listen(PORT, () => {
      console.log(
        `Backend running at http://localhost:${PORT}`
      )
    })
  } catch (error) {
    console.error("Startup failed:", error.message)
    process.exit(1)
  }
}

startServer()
