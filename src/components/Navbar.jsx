// src/components/Navbar.jsx
import { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { FaHome, FaHeart, FaSignOutAlt, FaMoon, FaSun } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { darkMode, setDarkMode } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Only show buyer navigation when user is logged in as buyer
  const isBuyer = user?.role === 'buyer';

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        
        {/* Logo */}
        <Link 
          to="/dashboard" 
          className="flex items-center gap-3 text-2xl font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition"
        >
          <FaHome className="text-3xl" />
          BuyerPortal
        </Link>

        {/* Navigation Links - Only for Buyers */}
        {isBuyer && (
          <div className="flex items-center gap-8">
            <Link 
              to="/dashboard" 
              className={`flex items-center gap-2 transition font-medium ${
                location.pathname === '/dashboard' 
                  ? 'text-indigo-600 dark:text-indigo-400' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400'
              }`}
            >
              <FaHome /> Dashboard
            </Link>
            
            <Link 
              to="/favourites" 
              className={`flex items-center gap-2 transition font-medium ${
                location.pathname === '/favourites' 
                  ? 'text-indigo-600 dark:text-indigo-400' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400'
              }`}
            >
              <FaHeart /> Favourites
            </Link>
          </div>
        )}

        {/* Right Side Controls */}
        <div className="flex items-center gap-4">
          
          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-3 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition text-xl"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>

          {/* User Info & Logout */}
          {user && (
            <div className="flex items-center gap-4 pl-4 border-l border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user.role}</p>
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

export default Navbar;