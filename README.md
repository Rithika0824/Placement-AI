# 🚀 PlacementAI

### Full-Stack Placement Tracking and Management System

PlacementAI is a MERN stack web application designed to help students organize job applications, track recruitment progress and manage placement opportunities through a centralized dashboard.

## 📌 Problem Statement

Students applying to multiple companies often struggle to track application statuses, interview progress and recruitment outcomes across different platforms.

PlacementAI simplifies this process by providing a personalized application management system.

## ✨ Features

- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Personalized application dashboard
- Create, view, update and delete applications
- Search by company name or job role
- Filter applications by recruitment status
- Application and recruitment statistics
- MongoDB database integration
- RESTful backend APIs

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| API | REST API |
| Version Control | Git, GitHub |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[REST API Requests]
    C --> D[Express Backend]
    D --> E[JWT Authentication]
    E --> F[Application Management]
    F --> G[Mongoose]
    G --> H[(MongoDB Database)]
    H --> D
    D --> B
```

## 📂 Project Structure

```text
Placement-AI/
├── backend/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   └── user.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Rithika0824/Placement-AI.git
cd Placement-AI
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
```

Never commit actual credentials to GitHub.

Start the backend:

```bash
node server.js
```

### 3. Configure the frontend

Open a separate terminal from the project root.

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite.

## 🔐 Authentication Flow

1. The user registers with their credentials.
2. The password is hashed using bcrypt.
3. User information is stored in MongoDB.
4. During login, the backend verifies the password.
5. The server generates a JWT token.
6. The frontend sends the token with protected API requests.
7. Authentication middleware validates the token.
8. Authenticated users access their application records.

## 📊 Dashboard

The dashboard provides application management,
company and role search, recruitment status filters
and summary statistics.

## 🔒 Security

- Password hashing with bcrypt
- JWT authentication middleware
- Environment variables for sensitive credentials
- Protected application management endpoints
- Gitignore configuration for environment files

## 🚧 Future Enhancements

- AI-powered resume analysis
- Job description matching
- Interview preparation recommendations
- Application deadline reminders
- Advanced placement analytics
- Cloud deployment
- Automated API testing

## 👩‍💻 Author

**Rithika S**

B.E. Electronics and Communication Engineering  
Sathyabama Institute of Science and Technology

[LinkedIn](https://www.linkedin.com/in/rithika-srila-s/) |
[GitHub](https://github.com/Rithika0824)

---

Built to simplify the student placement journey.
