import React, { useState, useEffect, useRef } from 'react';
import { X, Tag, FileText, Camera, Trash2, Edit3 } from 'lucide-react';

export default function EditAssetModal({ isOpen, onClose, asset, onUpdateAsset, existingCategories = [] }) {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    asset_code: '',
    category: '',
    condition: '',
    quantity: 1,
    status: 'available',
    image_url: ''
  });

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (asset) {
      setFormData({
        id: asset.id,
        name: asset.name || '',
        asset_code: asset.asset_code || '',
        category: asset.category || '',
        condition: asset.condition || '',
        quantity: asset.quantity || 1,
        status: asset.status || 'available',
        image_url: asset.image_url || ''
      });
    }
  }, [asset]);

  if (!isOpen || !asset) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, image_url: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image_url: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.asset_code) return;

    onUpdateAsset({
      ...formData,
      category: formData.category.trim() || 'Umum',
      quantity: Math.max(1, parseInt(formData.quantity, 10) || 1),
      image_url: formData.image_url || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80'
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200/90 rounded-[2.5rem] max-w-md w-full p-6 shadow-2xl shadow-slate-950/10 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto text-slate-800">
        
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Edit3 size={12} /> Edit Aset Studio
            </span>
            <h3 className="text-lg font-black text-slate-900">{asset.name}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Upload / Change Foto */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Foto Barang</label>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              ref={fileInputRef}
              onChange={handleImageChange}
              className="hidden"
            />

            {formData.image_url ? (
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-slate-200 group">
                <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 bg-red-600/90 text-white p-1.5 rounded-full hover:bg-red-700 transition shadow-lg"
                  title="Hapus foto"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-slate-400 rounded-2xl p-5 text-center cursor-pointer transition bg-slate-50 hover:bg-slate-100/60 flex flex-col items-center justify-center gap-2"
              >
                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm">
                  <Camera size={18} />
                </div>
                <span className="text-xs font-bold text-slate-700">Ubah Foto Barang</span>
                <span className="text-[10px] text-slate-400">Pilih dari Galeri atau Kamera</span>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Nama Barang / Model</label>
            <div className="relative">
              <Tag size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                placeholder="Nama Barang"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Kode Aset</label>
              <input
                type="text"
                required
                placeholder="CAM-001"
                value={formData.asset_code}
                onChange={(e) => setFormData({ ...formData, asset_code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition font-mono uppercase font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Stok / Qty</label>
              <input
                type="number"
                min="1"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Kategori</label>
              <input
                type="text"
                list="edit-category-suggestions"
                required
                placeholder="Kategori..."
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition"
              />
              <datalist id="edit-category-suggestions">
                <option value="Camera" />
                <option value="Gadget" />
                <option value="Audio" />
                <option value="Lighting" />
                <option value="Drone" />
                <option value="Laptop" />
                <option value="Accessories" />
                {existingCategories.map((c, i) => (
                  <option key={i} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Kondisi & Kelengkapan</label>
            <div className="relative">
              <FileText size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Deskripsi kondisi..."
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-extrabold text-white bg-zinc-900 hover:bg-black rounded-full transition shadow-md shadow-zinc-950/20 active:scale-95"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
