import React, { useState, useEffect } from 'react';
import { X, Calendar, User, FileText, CheckCircle2 } from 'lucide-react';
import { getTodayLocalDate } from '../services/supabaseService';

export default function BorrowModal({ asset, onClose, onConfirm, user }) {
  const [borrowerName, setBorrowerName] = useState(user?.name || '');
  const [returnDate, setReturnDate] = useState('');
  const [purpose, setPurpose] = useState('');
  const todayStr = getTodayLocalDate();

  useEffect(() => {
    if (user?.name) {
      setBorrowerName(user.name);
    }
  }, [user]);

  if (!asset) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!borrowerName) return;

    onConfirm({
      assetId: asset.id,
      borrowerName,
      borrowerEmail: user?.email || '',
      borrowDate: todayStr,
      expectedReturnDate: '',
      purpose,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200/90 rounded-[2.5rem] max-w-md w-full p-6 shadow-2xl shadow-slate-950/10 animate-in fade-in zoom-in-95 duration-150 text-slate-800">
        
        {/* Header Modal */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{asset.category} • {asset.asset_code}</span>
            <h3 className="text-lg font-black text-slate-900">{asset.name}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition">
            <X size={18} />
          </button>
        </div>

        {/* Form Peminjaman */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700">Nama Peminjam</label>
              {user?.name && (
                <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-1 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 size={11} /> Otomatis Terdeteksi
                </span>
              )}
            </div>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                placeholder="Masukan nama peminjam"
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition font-medium"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Keperluan Peminjaman (Opsional)</label>
            <div className="relative">
              <FileText size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <textarea
                rows={2}
                placeholder="Contoh: Shooting video profil & testing gadget"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition resize-none"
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
              Konfirmasi Pinjam
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
