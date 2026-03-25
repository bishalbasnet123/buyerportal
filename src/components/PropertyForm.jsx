// components/PropertyForm.jsx
import { useState } from 'react';

const PropertyForm = ({ initialData = {}, onSubmit, loading }) => {
  const [form, setForm] = useState({
    title: initialData.title || '',
    price: initialData.price || '',
    address: initialData.address || '',
    description: initialData.description || '',
    bedrooms: initialData.bedrooms || '',
    bathrooms: initialData.bathrooms || '',
    area_sqft: initialData.area_sqft || '',
  });

  // Primary image state
  const [primaryFile, setPrimaryFile] = useState(null);
  const [primaryPreview, setPrimaryPreview] = useState(initialData.image_url || null);
  const [keepPrimary, setKeepPrimary] = useState(!!initialData.image_url);

  // Gallery images state
  const [galleryFiles, setGalleryFiles] = useState([]);                        // new files to upload
  const [galleryPreviews, setGalleryPreviews] = useState([]);                  // preview URLs for new files
  const [existingImages, setExistingImages] = useState(initialData.images || []); // already-saved images
  const [removedImageIds, setRemovedImageIds] = useState([]);                  // IDs to delete on save

  // ── Field change ────────────────────────────────────────────────────────────
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // ── Primary image ────────────────────────────────────────────────────────────
  const handlePrimaryChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPrimaryFile(file);
    setPrimaryPreview(URL.createObjectURL(file));
    setKeepPrimary(true);
  };

  const removePrimary = () => {
    setPrimaryFile(null);
    setPrimaryPreview(null);
    setKeepPrimary(false);
  };

  // ── Gallery images ───────────────────────────────────────────────────────────
  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const previews = files.map((f) => URL.createObjectURL(f));
    setGalleryFiles((prev) => [...prev, ...files]);
    setGalleryPreviews((prev) => [...prev, ...previews]);
    // Reset input so same file can be re-selected after removal
    e.target.value = '';
  };

  const removeNewGalleryImage = (index) => {
    URL.revokeObjectURL(galleryPreviews[index]);
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (imageId) => {
    setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
    setRemovedImageIds((prev) => [...prev, imageId]);
  };

  // ── Submit ───────────────────────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();

    // Text fields
    Object.entries(form).forEach(([key, val]) => formData.append(key, val));

    // Primary image
    if (primaryFile) {
      formData.append('primary_image', primaryFile);
    }

    // Gallery files
    galleryFiles.forEach((file) => formData.append('gallery_images', file));

    // Removed existing gallery image IDs (comma-separated)
    if (removedImageIds.length) {
      formData.append('removed_image_ids', removedImageIds.join(','));
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* ── Basic Info ───────────────────────────────────────────────────────── */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          required
          placeholder="e.g. Modern 3-bedroom apartment"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Price ($) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            required
            placeholder="250000"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Area (sqft)
          </label>
          <input
            type="number"
            name="area_sqft"
            value={form.area_sqft}
            onChange={handleChange}
            placeholder="1200"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Address <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="address"
          value={form.address}
          onChange={handleChange}
          required
          placeholder="123 Main St, City, State"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bedrooms</label>
          <input
            type="number"
            name="bedrooms"
            value={form.bedrooms}
            onChange={handleChange}
            placeholder="3"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bathrooms</label>
          <input
            type="number"
            name="bathrooms"
            value={form.bathrooms}
            onChange={handleChange}
            placeholder="2"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={4}
          placeholder="Describe the property..."
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:border-indigo-500 resize-none"
        />
      </div>

      {/* ── Primary / Hero Image ─────────────────────────────────────────────── */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Primary Image <span className="text-gray-400 text-xs">(Hero photo shown on cards)</span>
        </label>

        {primaryPreview ? (
          <div className="relative w-full">
            <img
              src={primaryPreview}
              alt="Primary preview"
              className="w-full h-56 object-cover rounded-2xl border border-gray-200 dark:border-gray-700"
            />
            <span className="absolute top-2 left-2 bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
              Primary
            </span>
            <button
              type="button"
              onClick={removePrimary}
              className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white w-8 h-8 rounded-full flex items-center justify-center text-lg font-bold shadow"
              title="Remove primary image"
            >
              ×
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl cursor-pointer hover:border-indigo-500 transition bg-gray-50 dark:bg-gray-800">
            <span className="text-4xl mb-2">🖼️</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">Click to upload primary image</span>
            <span className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP · max 10 MB</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePrimaryChange}
            />
          </label>
        )}
      </div>

      {/* ── Gallery / Additional Images ──────────────────────────────────────── */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Gallery Images <span className="text-gray-400 text-xs">(Up to 10 additional photos)</span>
        </label>

        {/* Grid of existing + new previews */}
        {(existingImages.length > 0 || galleryPreviews.length > 0) && (
          <div className="grid grid-cols-3 gap-3 mb-3">
            {/* Already-saved images (edit mode) */}
            {existingImages.map((img) => (
              <div key={img.id} className="relative aspect-square">
                <img
                  src={img.image_url}
                  alt="Gallery"
                  className="w-full h-full object-cover rounded-xl border border-gray-200 dark:border-gray-700"
                />
                <button
                  type="button"
                  onClick={() => removeExistingImage(img.id)}
                  className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold shadow"
                  title="Remove image"
                >
                  ×
                </button>
              </div>
            ))}

            {/* Newly selected files */}
            {galleryPreviews.map((src, i) => (
              <div key={i} className="relative aspect-square">
                <img
                  src={src}
                  alt={`New gallery ${i + 1}`}
                  className="w-full h-full object-cover rounded-xl border-2 border-indigo-300 dark:border-indigo-600"
                />
                <span className="absolute top-1 left-1 bg-indigo-600 text-white text-xs px-1.5 py-0.5 rounded-full">new</span>
                <button
                  type="button"
                  onClick={() => removeNewGalleryImage(i)}
                  className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold shadow"
                  title="Remove image"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Upload button */}
        {(existingImages.length + galleryFiles.length) < 10 && (
          <label className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:border-indigo-500 transition bg-gray-50 dark:bg-gray-800">
            <span className="text-2xl">📷</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Add gallery photos ({existingImages.length + galleryFiles.length}/10)
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleGalleryChange}
            />
          </label>
        )}
      </div>

      {/* ── Submit ───────────────────────────────────────────────────────────── */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold rounded-2xl transition-colors"
      >
        {loading ? 'Saving...' : initialData.id ? 'Update Property' : 'Create Property'}
      </button>
    </form>
  );
};

export default PropertyForm;