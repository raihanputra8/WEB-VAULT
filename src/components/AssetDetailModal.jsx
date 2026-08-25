import React from 'react';
import { X, Package, CheckCircle2, Clock, User, Tag, ShieldCheck, PlusCircle, RotateCcw } from 'lucide-react';

export default function AssetDetailModal({
  asset,
  onClose,
  onBorrow,
  onReturn,
  activeLoans = [],
  user = null,
  isAdmin = false,
  onEdit
}) {
  if (!asset) return null;

  const totalQuantity = Math.max(1, asset.quantity || 1);
  const assetActiveLoans = activeLoans.filter(
    (l) => l.assetId === asset.id && l.status === 'active'
  );
  const borrowedCount = assetActiveLoans.length;
  const availableQuantity = Math.max(0, totalQuantity - borrowedCount);
  const isAvailable = availableQuantity > 0;
  const stockPercentage = Math.round((availableQuantity / totalQuantity) * 100);

  const userActiveLoan = assetActiveLoans.find(
    (l) =>
      (user?.name && l.borrowerName === user.name) ||
      (user?.email && l.borrowerEmail === user.email)
  );

  const canUserReturn = Boolean(userActiveLoan) || isAdmin;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200/90 rounded-[2.5rem] max-w-lg w-full overflow-hidden shadow-2xl shadow-slate-950/10 text-slate-800 relative flex flex-col max-h-[90vh]">
        {/* Header Gambar & Sticky Close */}
        <div className="relative aspect-video w-full bg-slate-950 shrink-0">
          <img
            src={asset.image_url}
            alt={asset.name}
            className="w-full h-full object-cover opacity-90"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white bg-slate-900/60 hover:bg-slate-900 backdrop-blur-md rounded-full border border-white/20 transition shadow-lg"
          >
            <X size={18} />
          </button>

          {/* Badges on Image */}
          <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-white">
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20 backdrop-blur-md border border-white/30 text-white">
              {asset.category} &bull; {asset.asset_code}
            </span>

            <span
              className={`px-3 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1.5 backdrop-blur-md border ${
                isAvailable
                  ? 'bg-emerald-500/80 border-emerald-400 text-white'
                  : 'bg-rose-500/80 border-rose-400 text-white'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-emerald-200 animate-pulse' : 'bg-rose-200'}`}></span>
              {isAvailable ? `Stok: ${availableQuantity}/${totalQuantity} Siap` : 'Stok Habis'}
            </span>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div>
            <h2 className="text-xl font-black text-slate-900 leading-snug">{asset.name}</h2>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
              <ShieldCheck size={14} className="text-zinc-900" />
              <span>Kondisi Aset: <strong className="text-slate-800 font-bold">{asset.condition}</strong></span>
            </p>
          </div>

          {/* Availability Progress */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Package size={15} className="text-slate-500" /> Ketersediaan Stok Studio
              </span>
              <span className="font-mono text-slate-900">{availableQuantity} dari {totalQuantity} unit</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  stockPercentage > 0 ? 'bg-zinc-900' : 'bg-slate-300'
                }`}
                style={{ width: `${stockPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Active Borrowers Section */}
          <div>
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
              <Clock size={13} /> Peminjam Aktif Saat Ini ({borrowedCount})
            </h4>

            {assetActiveLoans.length === 0 ? (
              <div className="text-xs text-slate-500 bg-emerald-50/50 border border-emerald-200/60 rounded-2xl p-3.5 flex items-center gap-2 text-emerald-700 font-medium">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>Semua unit aset dalam kondisi tersedia di studio.</span>
              </div>
            ) : (
              <div className="space-y-2">
                {assetActiveLoans.map((loan) => (
                  <div
                    key={loan.id}
                    className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-3 shadow-sm text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold text-xs uppercase">
                        {(loan.borrowerName || 'S')[0]}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{loan.borrowerName || 'Staf Studio'}</div>
                        <div className="text-[10px] text-slate-400">Pinjam: {loan.borrowDate || '-'}</div>
                      </div>
                    </div>

                    {(isAdmin || (user?.email && loan.borrowerEmail === user.email)) && (
                      <button
                        onClick={() => {
                          onClose();
                          onReturn && onReturn(asset, loan);
                        }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-full border border-slate-200 transition"
                      >
                        Kembalikan
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          {isAdmin && (
            <button
              onClick={() => {
                onClose();
                onEdit && onEdit(asset);
              }}
              className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-full transition shadow-sm"
            >
              Edit Aset
            </button>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
            >
              Tutup
            </button>

            {isAvailable && (
              <button
                onClick={() => {
                  onClose();
                  onBorrow && onBorrow(asset);
                }}
                className="px-5 py-2.5 text-xs font-extrabold text-white bg-zinc-900 hover:bg-black rounded-full transition shadow-md shadow-zinc-950/20 active:scale-95 flex items-center gap-1.5"
              >
                <PlusCircle size={14} /> Pinjam Barang Ini
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
