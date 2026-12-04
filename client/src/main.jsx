
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App.jsx'
import Destination from './Destination.jsx'
import TripPlanner from './TripPlanner.jsx'
import Login from './Login.jsx'
import './index.css'
import Register from './Register.jsx'
import Dashboard from './Dashboard.jsx'
import AdminDashboard from './AdminDashboard.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/destination/:name" element={<Destination />} />
        <Route path="/destination/:name/plan" element={<TripPlanner />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
