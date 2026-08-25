import React from 'react';
import { Edit2, Trash2, Eye } from 'lucide-react';

export default function AssetCard({
  asset,
  onBorrow,
  onReturn,
  isAdmin,
  onEdit,
  onDelete,
  onClickCard,
  activeLoans = [],
  user = null
}) {
  const totalQuantity = Math.max(1, asset.quantity || 1);
  const assetActiveLoans = (activeLoans || []).filter(
    (l) => l.assetId === asset.id && l.status === 'active'
  );
  const borrowedCount = assetActiveLoans.length;
  const availableQuantity = Math.max(0, totalQuantity - borrowedCount);
  const isAvailable = availableQuantity > 0;
  const stockPercentage = Math.round((availableQuantity / totalQuantity) * 100);

  // Check if logged-in user has borrowed this asset
  const userActiveLoan = assetActiveLoans.find(
    (l) =>
      (user?.name && l.borrowerName === user.name) ||
      (user?.email && l.borrowerEmail === user.email)
  );

  const canUserReturn = Boolean(userActiveLoan) || isAdmin;
  const mainBorrowerName = userActiveLoan
    ? userActiveLoan.borrowerName
    : assetActiveLoans[0]?.borrowerName || 'Staf Studio';

  return (
    <div
      onClick={() => onClickCard && onClickCard(asset)}
      className="bg-white border border-slate-200/90 rounded-[2rem] p-5 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group cursor-pointer"
    >
      <div>
        {/* Gambar & Badge Status Stok */}
        <div className="relative aspect-video w-full bg-slate-100 rounded-2xl overflow-hidden mb-4 border border-slate-200/60">
          <img
            src={asset.image_url}
            alt={asset.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-end p-3">
            <span className="text-[11px] font-bold text-white flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
              <Eye size={12} /> Lihat Detail Aset
            </span>
          </div>

          {/* Admin Quick Action Buttons (Edit / Delete) */}
          {isAdmin && (
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit && onEdit(asset);
                }}
                className="p-2 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200 text-slate-700 hover:text-black shadow-sm transition active:scale-95"
                title="Edit Details Aset"
              >
                <Edit2 size={13} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete && onDelete(asset);
                }}
                className="p-2 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200 text-rose-600 hover:text-rose-700 shadow-sm transition active:scale-95"
                title="Hapus Aset"
              >
                <Trash2 size={13} />
              </button>
            </div>
          )}

          {/* Badge Ketersediaan Stok */}
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/95 backdrop-blur-md border border-slate-200 text-slate-800 shadow-sm">
            <span
              className={`w-2 h-2 rounded-full ${
                isAvailable ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            ></span>
            {isAvailable ? `Stok: ${availableQuantity}/${totalQuantity}` : 'Habis Dipinjam'}
          </span>
        </div>

        {/* Info Barang */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
            <span>{asset.category} &bull; {asset.asset_code}</span>
          </div>

          <h3 className="font-extrabold text-slate-900 text-base leading-snug line-clamp-1 group-hover:text-black transition-colors">
            {asset.name}
          </h3>

          <p className="text-xs text-slate-500 leading-relaxed line-clamp-1">
            Kondisi: <span className="text-slate-700 font-semibold">{asset.condition}</span>
          </p>

          {/* Mini Stock Progress Bar */}
          <div className="pt-1.5">
            <div className="w-full bg-slate-100 rounded-full h-1.5 border border-slate-200/60 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  stockPercentage > 0 ? 'bg-zinc-900' : 'bg-slate-200'
                }`}
                style={{ width: `${stockPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Aksi Tombol & Info Peminjam */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold min-w-0 truncate">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isAvailable ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
          <span className="truncate">
            {isAvailable
              ? `${availableQuantity} Unit Siap`
              : `Dipinjam: ${mainBorrowerName}`}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isAvailable && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onBorrow(asset);
              }}
              className="px-4 py-2 bg-zinc-900 hover:bg-black text-white text-xs font-extrabold rounded-full transition-all duration-200 shadow-md shadow-zinc-950/20 active:scale-95 whitespace-nowrap"
            >
              Pinjam Barang
            </button>
          )}

          {borrowedCount > 0 && canUserReturn && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReturn && onReturn(asset, userActiveLoan || assetActiveLoans[0]);
              }}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-full transition border border-slate-200 shadow-sm whitespace-nowrap"
              title={userActiveLoan ? "Kembalikan pinjaman Anda" : "Kembalikan (Akses Admin)"}
            >
              Kembalikan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
