# GoVenture
## Travel Planning & Booking Platform

**Project Type:** MERN Stack Capstone Project  
**Domain:** Travel and Tourism  
**Developer:** GoVenture Project Team  
**Year:** 2026

---

## 1. Project Overview

GoVenture is a web-based travel planning and booking platform developed using the MERN stack. It helps users discover travel destinations, explore tourist attractions, plan journeys, and manage their bookings through a user-friendly interface.

The platform also provides an administrative dashboard for managing users, trips, and bookings.

## 2. Problem Statement

Planning a trip often requires users to visit multiple websites to discover destinations, organize travel plans, and manage bookings.

GoVenture aims to bring these activities together in one platform, making the travel planning experience more convenient and organized.

## 3. Project Objectives

- Develop a responsive travel planning website.
- Allow users to discover destinations around the world.
- Provide destination search and attraction discovery.
- Implement secure user registration and login.
- Allow users to create and manage travel plans.
- Provide trip booking and cancellation functionality.
- Develop an administrative dashboard.
- Store and manage application data using MongoDB.

## 4. Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development server and build tool |
| CSS | User interface styling |
| React Router | Page navigation |
| Node.js | Backend runtime |
| Express.js | Backend API development |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |

## 5. System Architecture

GoVenture follows a client-server architecture.

**Frontend:** The React application provides the user interface and communicates with the backend through HTTP requests.

**Backend:** Node.js and Express.js handle API requests, authentication, trip management, bookings, and administrative operations.

**Database:** MongoDB stores user accounts, trip information, and booking records.

## 6. Main Modules

### 6.1 Destination Discovery
- Search for destinations.
- Explore destination information.
- View destination photographs.
- Discover tourist attractions.

### 6.2 User Authentication
- User registration.
- User login.
- Password hashing.
- JWT-based authentication.

### 6.3 Trip Planning
- Create travel plans.
- Select destination and trip details.
- Manage planned trips.

### 6.4 Booking Management
- Create bookings.
- View booking information.
- Cancel bookings.
- Manage booking payment status.

### 6.5 Admin Dashboard
- View platform statistics.
- Manage users.
- View trips.
- Monitor bookings.
- Manage user roles.

## 7. Database Design

The application uses MongoDB with Mongoose models.

The main database collections are:

- **Users:** Stores user account details, password hashes, and roles.
- **Trips:** Stores travel plan information and associated details.
- **Bookings:** Stores booking information, user references, trip references, and payment status.

## 8. Security Features

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected routes restrict unauthorized access.
- Environment variables are used for sensitive configuration.
- Private configuration files are excluded from Git.

## 9. Installation and Execution

### Requirements
- Node.js
- npm
- MongoDB Atlas account or local MongoDB

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

Start the backend:

```bash
npm start
```

### Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local frontend URL provided by Vite, usually:

`http://localhost:5173`

## 10. Future Enhancements

- Online payment gateway integration.
- User reviews and ratings.
- Interactive maps and route planning.
- Personalized travel recommendations.
- Email booking confirmations.
- Advanced travel filters.
- Mobile application support.

## 11. Conclusion

GoVenture demonstrates the practical application of full-stack web development using the MERN stack.

The project integrates destination discovery, user authentication, trip planning, booking management, and administrative functionality into one platform.

It provides a foundation for a more comprehensive travel management solution and can be extended with additional features in the future.

---

**GitHub Repository:**  
https://github.com/Senpaioo888/GoVenture

**Project:** GoVenture – Travel Planning & Booking Platform