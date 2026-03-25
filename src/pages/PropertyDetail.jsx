// pages/PropertyDetail.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import Navbar from '../components/Navbar';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/properties/${id}`)
      .then(res => {
        setProperty(res.data);
        setLoading(false);
      })
      .catch(() => navigate('/admin/properties'));
  }, [id]);

  if (loading) return <div className="text-center py-20">Loading property...</div>;

  return (
    <>
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-12">
        <button onClick={() => navigate('/admin/properties')} className="mb-8 text-indigo-600 hover:underline">← Back to Properties</button>

        <div className="grid md:grid-cols-2 gap-12">
          <div>
            {property.image_url ? (
              <img src={property.image_url} alt={property.title} className="w-full rounded-3xl shadow-xl" />
            ) : (
              <div className="w-full h-96 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl flex items-center justify-center text-8xl">🏡</div>
            )}
          </div>

          <div>
            <h1 className="text-4xl font-bold">{property.title}</h1>
            <p className="text-5xl font-bold text-emerald-600 mt-4">${Number(property.price).toLocaleString()}</p>

            <div className="mt-8 space-y-4 text-lg">
              <p><strong>Address:</strong> {property.address}</p>
              <p><strong>Bedrooms:</strong> {property.bedrooms}</p>
              <p><strong>Bathrooms:</strong> {property.bathrooms}</p>
              <p><strong>Area:</strong> {property.area_sqft} sqft</p>
            </div>

            {property.description && (
              <div className="mt-10">
                <h3 className="font-semibold text-xl mb-3">Description</h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{property.description}</p>
              </div>
            )}

            <button
              onClick={() => navigate(`/admin/properties?edit=${property.id}`)}
              className="mt-12 w-full py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700"
            >
              Edit This Property
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default PropertyDetail;