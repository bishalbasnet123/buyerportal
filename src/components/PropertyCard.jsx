// components/PropertyCard.jsx
import { useNavigate } from 'react-router-dom';

const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || '';

const PropertyCard = ({ property, isFavourite, onToggleFavourite }) => {
  const navigate = useNavigate();

  const imageUrl = property.image_url
    ? `${BASE_URL}${property.image_url}`
    : null;

  return (
    <div
      onClick={() => navigate(`/properties/${property.id}`)}
      className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
    >
      {/* Image */}
      <div className="h-48 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-6xl overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <span>🏡</span>
        )}
      </div>

      <div className="p-5">
        <h3 className="text-xl font-semibold text-gray-900 line-clamp-1">{property.title}</h3>
        <p className="text-2xl font-bold text-emerald-600 mt-1">
          ${Number(property.price).toLocaleString()}
        </p>
        <p className="text-gray-500 text-sm mt-2 line-clamp-1">{property.address}</p>

        {/* Stats row */}
        {(property.bedrooms || property.bathrooms || property.area_sqft) && (
          <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
            {property.bedrooms > 0 && <span>🛏 {property.bedrooms} bed</span>}
            {property.bathrooms > 0 && <span>🚿 {property.bathrooms} bath</span>}
            {property.area_sqft > 0 && <span>📐 {Number(property.area_sqft).toLocaleString()} sqft</span>}
          </div>
        )}

        {/* Favourite button — stopPropagation so clicking it doesn't navigate */}
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavourite(property.id); }}
          className={`mt-5 w-full py-3 rounded-xl font-medium transition ${
            isFavourite
              ? 'bg-red-100 text-red-600 hover:bg-red-200'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {isFavourite ? '❤️ Remove from Favourites' : '⭐ Add to Favourites'}
        </button>
      </div>
    </div>
  );
};

export default PropertyCard;