// pages/BuyerPropertyDetail.jsx
import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';

const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || '';

const BuyerPropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(null);
  const [isFavourite, setIsFavourite] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  // ── Fetch property ─────────────────────────────────────────────────────────
  useEffect(() => {
    api.get(`/properties/${id}`)
      .then((res) => {
        setProperty(res.data);
        setActiveImage(res.data.image_url || res.data.images?.[0]?.image_url || null);
        setLoading(false);
      })
      .catch(() => navigate('/dashboard'));
  }, [id, navigate]);

  // ── Check favourite status ─────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    api.get('/favourites')
      .then((res) => setIsFavourite(res.data.includes(Number(id))))
      .catch(() => {});
  }, [id, user]);

  // ── Toggle favourite ───────────────────────────────────────────────────────
  const handleToggleFavourite = async () => {
    if (!user) return navigate('/login');
    setFavLoading(true);
    try {
      if (isFavourite) {
        await api.delete(`/favourites/${id}`);
        setIsFavourite(false);
      } else {
        await api.post('/favourites', { propertyId: Number(id) });
        setIsFavourite(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update favourites');
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
          <p className="text-xl text-gray-400 animate-pulse">Loading property...</p>
        </div>
      </>
    );
  }

  // Build all images list: primary first, then gallery
  const allImages = [
    ...(property.image_url ? [{ id: 'primary', image_url: property.image_url }] : []),
    ...(property.images || []),
  ];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-10 px-4">
        <div className="max-w-5xl mx-auto">

          {/* Back link */}
          <button
            onClick={() => navigate('/dashboard')}
            className="mb-6 flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium"
          >
            ← Back to listings
          </button>

          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl overflow-hidden">

            {/* ── Image Gallery ─────────────────────────────────────────────── */}
            <div className="flex flex-col">
              {/* Main / active image */}
              <div className="w-full h-80 md:h-[28rem] bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center text-8xl overflow-hidden">
                {activeImage ? (
                  <img
                    src={`${BASE_URL}${activeImage}`}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>🏡</span>
                )}
              </div>

              {/* Thumbnail strip — only shown when there are multiple images */}
              {allImages.length > 1 && (
                <div className="flex gap-3 px-6 py-4 overflow-x-auto bg-gray-50 dark:bg-gray-800">
                  {allImages.map((img) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImage(img.image_url)}
                      className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition ${
                        activeImage === img.image_url
                          ? 'border-indigo-500 ring-2 ring-indigo-300'
                          : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={`${BASE_URL}${img.image_url}`}
                        alt="thumbnail"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── Property Details ──────────────────────────────────────────── */}
            <div className="p-8 md:p-12">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                <div className="flex-1">
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                    {property.title}
                  </h1>
                  <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">{property.address}</p>
                </div>

                <div className="text-right">
                  <p className="text-4xl font-bold text-emerald-600">
                    ${Number(property.price).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-6 mt-8">
                {property.bedrooms > 0 && (
                  <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-800 rounded-2xl px-5 py-4">
                    <span className="text-3xl">🛏</span>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Bedrooms</p>
                      <p className="text-xl font-bold dark:text-white">{property.bedrooms}</p>
                    </div>
                  </div>
                )}
                {property.bathrooms > 0 && (
                  <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-800 rounded-2xl px-5 py-4">
                    <span className="text-3xl">🚿</span>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Bathrooms</p>
                      <p className="text-xl font-bold dark:text-white">{property.bathrooms}</p>
                    </div>
                  </div>
                )}
                {property.area_sqft > 0 && (
                  <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-800 rounded-2xl px-5 py-4">
                    <span className="text-3xl">📐</span>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Area</p>
                      <p className="text-xl font-bold dark:text-white">
                        {Number(property.area_sqft).toLocaleString()} sqft
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              {property.description && (
                <div className="mt-10">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">About this property</h2>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg">
                    {property.description}
                  </p>
                </div>
              )}

              {/* Favourite CTA */}
              <button
                onClick={handleToggleFavourite}
                disabled={favLoading}
                className={`mt-12 w-full py-5 rounded-2xl text-lg font-semibold transition ${
                  isFavourite
                    ? 'bg-red-100 text-red-600 hover:bg-red-200'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                } disabled:opacity-60`}
              >
                {favLoading
                  ? 'Updating...'
                  : isFavourite
                  ? '❤️ Remove from Favourites'
                  : '⭐ Save to Favourites'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BuyerPropertyDetail;