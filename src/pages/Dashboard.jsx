// src/pages/Dashboard.jsx
import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/api';
import Navbar from '../components/Navbar';
import PropertyCard from '../components/PropertyCard';

const Dashboard = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Fetch Properties and Favourites
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const [propertiesRes, favouritesRes] = await Promise.all([
          api.get('/properties'),
          api.get('/favourites')
        ]);

        setProperties(propertiesRes.data);
        setFavourites(favouritesRes.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load properties. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const toggleFavourite = async (propertyId) => {
    const isFav = favourites.includes(propertyId);

    try {
      if (isFav) {
        await api.delete(`/favourites/${propertyId}`);
        setFavourites(favourites.filter(id => id !== propertyId));
      } else {
        await api.post('/favourites', { propertyId });
        setFavourites([...favourites, propertyId]);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-xl text-gray-500 dark:text-gray-400">Loading properties...</div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.name} 👋
          </h1>
          <p className="text-emerald-600 dark:text-emerald-400 font-medium mt-1">
            Discover your dream property
          </p>
        </div>

        {error && (
          <div className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 p-4 rounded-2xl mb-8">
            {error}
          </div>
        )}

        {properties.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 border border-dashed border-gray-300 dark:border-gray-700 rounded-3xl p-20 text-center">
            <p className="text-2xl text-gray-400 dark:text-gray-500">No properties available yet</p>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Admin needs to add some properties first</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isFavourite={favourites.includes(property.id)}
                onToggleFavourite={toggleFavourite}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Dashboard;