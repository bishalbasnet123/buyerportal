// src/pages/AdminProperties.jsx
import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import PropertyForm from '../components/PropertyForm';

const AdminProperties = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Redirect if not admin
  useEffect(() => {
    if (!user || user.role !== 'admin') navigate('/admin/login');
  }, [user, navigate]);

  const fetchProperties = async () => {
    try {
      const res = await api.get('/properties');
      setProperties(res.data);
    } catch (err) {
      console.error('Failed to fetch properties:', err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') fetchProperties();
  }, [user]);

  // ── Handle Create / Update ────────────────────────────────────────────────
  // formData is already a FormData object (built inside PropertyForm)
  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      if (editingProperty) {
        await api.put(`/properties/${editingProperty.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/properties', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setShowForm(false);
      setEditingProperty(null);
      fetchProperties();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save property');
    } finally {
      setLoading(false);
    }
  };

  // Fetch full property (with images array) before opening edit form
  const handleEdit = async (property) => {
    try {
      const res = await api.get(`/properties/${property.id}`);
      setEditingProperty(res.data);
    } catch {
      setEditingProperty(property);
    }
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;
    try {
      await api.delete(`/properties/${id}`);
      fetchProperties();
    } catch {
      alert('Failed to delete property');
    }
  };

  const openCreateForm = () => {
    setEditingProperty(null);
    setShowForm(true);
  };

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:bg-gray-950">
        <p className="text-xl text-gray-500">Loading properties...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-10 dark:bg-gray-950 min-h-screen">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Manage Properties</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Add, edit, and delete real estate listings</p>
          </div>
          <button
            onClick={openCreateForm}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-2xl flex items-center gap-2 transition"
          >
            + Add New Property
          </button>
        </div>

        {/* Properties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.length === 0 ? (
            <div className="col-span-3 text-center py-20 text-gray-400">
              No properties found. Click "Add New Property" to get started.
            </div>
          ) : (
            properties.map((property) => (
              <div
                key={property.id}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition"
              >
                <div className="h-56 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center text-7xl">
                  {property.image_url ? (
                   <img
                      src={`http://localhost:5000${property.image_url}`}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    '🏡'
                  )}
                </div>

                <div className="p-6">
                  <h3 className="font-semibold text-xl dark:text-white line-clamp-2">{property.title}</h3>
                  <p className="text-2xl font-bold text-emerald-600 mt-2">
                    ${Number(property.price).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 line-clamp-2">{property.address}</p>

                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() => navigate(`/admin/properties/${property.id}`)}
                      className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-medium transition"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleEdit(property)}
                      className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-sm font-medium transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(property.id)}
                      className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl text-sm font-medium transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Property Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-auto">
              <div className="p-8">
                <h2 className="text-2xl font-bold mb-6 dark:text-white">
                  {editingProperty ? 'Edit Property' : 'Add New Property'}
                </h2>
                <PropertyForm
                  initialData={editingProperty || {}}
                  onSubmit={handleSubmit}
                  loading={loading}
                />
                <button
                  onClick={() => { setShowForm(false); setEditingProperty(null); }}
                  className="mt-4 w-full py-4 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-700 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminProperties;