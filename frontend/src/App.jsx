import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import io from 'socket.io-client';
import Dashboard from './components/Dashboard';
import ReportForm from './components/ReportForm';
import AdminPanel from './components/AdminPanel';

const socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000');

function App() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    socket.on('new_emergency', (emergency) => {
      setNotifications(prev => [`New emergency: ${emergency.title}`, ...prev].slice(0, 5));
      setTimeout(() => setNotifications(prev => prev.slice(1)), 5000);
    });
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-blue-600 text-white shadow-lg">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center py-4">
              <h1 className="text-2xl font-bold">Rec-Q Emergency System</h1>
              <div className="space-x-4">
                <Link to="/" className="hover:text-blue-200">Report Emergency</Link>
                <Link to="/dashboard" className="hover:text-blue-200">Dashboard</Link>
                <Link to="/admin" className="hover:text-blue-200">Admin Panel</Link>
              </div>
            </div>
          </div>
        </nav>

        {notifications.length > 0 && (
          <div className="fixed top-20 right-4 z-50 space-y-2">
            {notifications.map((notif, idx) => (
              <div key={idx} className="bg-red-500 text-white px-4 py-2 rounded shadow-lg animate-pulse">
                {notif}
              </div>
            ))}
          </div>
        )}

        <div className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<ReportForm />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;