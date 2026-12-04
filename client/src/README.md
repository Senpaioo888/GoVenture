
# 🌍 GoVenture – Travel Planning & Booking Platform

GoVenture is a MERN Stack travel planning and booking platform designed to help users discover destinations, plan trips, and manage travel bookings through a modern and user-friendly interface.

## ✨ Features

- 🌎 Explore destinations around the world.
- 🔍 Search for destinations.
- 📍 Discover tourist attractions.
- 👤 User registration and login.
- 🧳 Create and manage travel plans.
- 🎫 Book and cancel trips.
- 💳 Booking payment status management.
- 🛠️ Admin dashboard.
- 📊 Admin statistics and management.

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- React Router
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## 📁 Project Structure

```text
GoVenture/
├── client/
│   ├── public/
│   └── src/
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── index.js
│   └── package.json
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites
- Node.js
- npm
- MongoDB Atlas account or local MongoDB

### 1. Clone the repository

```bash
git clone https://github.com/Senpaioo888/GoVenture.git
cd GoVenture
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

### 3. Start the backend

```bash
npm start
```

### 4. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### 5. Start the frontend

```bash
npm run dev
```

Open the local URL shown in your terminal, usually:

http://localhost:5173

## 🔐 Security

- Environment variables are excluded from Git.
- Passwords are hashed before storage.
- JWT-based authentication protects authorized routes.

## 👨‍💻 Developer

**GoVenture – MERN Stack Capstone Project**

GitHub: https://github.com/Senpaioo888/GoVenture

---

*Explore the world. Plan your journey. GoVenture.*
