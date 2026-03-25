// src/pages/Favourites.jsx
import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/api';
import Navbar from '../components/Navbar';
import PropertyCard from '../components/PropertyCard';

const Favourites = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Fetch Favourites + Full Property Details
  useEffect(() => {
    const fetchFavourites = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const [favRes, propRes] = await Promise.all([
          api.get('/favourites'),
          api.get('/properties')
        ]);

        const favouriteIds = favRes.data;
        const allProperties = propRes.data;

        // Filter properties that are in favourites
        const favouriteProperties = allProperties.filter(prop => 
          favouriteIds.includes(prop.id)
        );

        setFavourites(favouriteIds);
        setProperties(favouriteProperties);
      } catch (err) {
        console.error('Failed to load favourites:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFavourites();
  }, [user]);

  const toggleFavourite = async (propertyId) => {
    try {
      await api.delete(`/favourites/${propertyId}`);
      setProperties(properties.filter(p => p.id !== propertyId));
      setFavourites(favourites.filter(id => id !== propertyId));
    } catch (err) {
      alert('Failed to remove from favourites');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-xl text-gray-500">Loading your favourites...</div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">My Favourites ❤️</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Properties you have saved
          </p>
        </div>

        {properties.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 border border-dashed border-gray-300 dark:border-gray-700 rounded-3xl p-20 text-center">
            <p className="text-3xl mb-4">🤍</p>
            <p className="text-2xl text-gray-400 dark:text-gray-500">No favourites yet</p>
            <p className="text-gray-500 dark:text-gray-400 mt-3">
              Start adding properties you like from the Dashboard
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isFavourite={true}
                onToggleFavourite={toggleFavourite}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Favourites;