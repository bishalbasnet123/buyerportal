// src/components/AdminNavbar.jsx
import { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';

// React Icons
import { 
  FaChartBar, 
  FaList, 
  FaPlus, 
  FaUsers, 
  FaSignOutAlt, 
  FaMoon, 
  FaSun 
} from 'react-icons/fa';

const AdminNavbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { darkMode, setDarkMode } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        
        <Link to="/admin/dashboard" className="flex items-center gap-3 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
          <span className="text-3xl">🔑</span>
          Admin Portal
        </Link>

        <div className="flex items-center gap-8">
          
          <Link 
            to="/admin/dashboard" 
            className={`flex items-center gap-2 transition ${location.pathname === '/admin/dashboard' ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-600 dark:text-gray-300 hover:text-indigo-600'}`}
          >
            <FaChartBar /> Dashboard
          </Link>

          <Link 
            to="/admin/properties" 
            className={`flex items-center gap-2 transition ${location.pathname.startsWith('/admin/properties') ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-600 dark:text-gray-300 hover:text-indigo-600'}`}
          >
            <FaList /> Properties
          </Link>

          <Link 
            to="/admin/properties" 
            className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 transition font-medium"
          >
            <FaPlus /> Add Property
          </Link>

          <Link 
            to="/admin/users" 
            className={`flex items-center gap-2 transition ${location.pathname === '/admin/users' ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-600 dark:text-gray-300 hover:text-indigo-600'}`}
          >
            <FaUsers /> Manage Users
          </Link>

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-3 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition text-xl"
          >
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>

          {/* User Info & Logout */}
          {user && (
            <div className="flex items-center gap-4 pl-4 border-l border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 dark:text-indigo-400 font-medium">A</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">Administrator</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-2xl text-sm font-medium transition"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;