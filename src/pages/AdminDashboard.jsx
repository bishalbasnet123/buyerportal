// pages/AdminDashboard.jsx
import { useState, useEffect, useContext } from 'react';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import AdminNavbar from '../components/AdminNavbar'; // ✅ Fix: was missing, caused ReferenceError

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const { darkMode } = useContext(ThemeContext);
  const [stats, setStats] = useState({ totalProperties: 0, totalUsers: 0, totalFavourites: 0 });

  // Redirect if not admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      window.location.href = '/admin/login';
    }
  }, [user]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [propRes, userRes] = await Promise.all([
          api.get('/properties'),
          api.get('/admin/users')
        ]);
        setStats({
          totalProperties: propRes.data.length,
          totalUsers: userRes.data.length,
          totalFavourites: 0 // You can extend later
        });
      } catch (err) {}
    };
    fetchStats();
  }, []);

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-gray-950 text-white' : 'bg-gray-50'}`}>
      <AdminNavbar /> {/* ✅ Now works — Navbar is imported above */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-4xl font-bold mb-10">Admin Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl shadow">
            <p className="text-gray-500 dark:text-gray-400">Total Properties</p>
            <p className="text-5xl font-bold mt-4">{stats.totalProperties}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl shadow">
            <p className="text-gray-500 dark:text-gray-400">Total Users</p>
            <p className="text-5xl font-bold mt-4">{stats.totalUsers}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl shadow">
            <p className="text-gray-500 dark:text-gray-400">Total Favourites</p>
            <p className="text-5xl font-bold mt-4">{stats.totalFavourites}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;