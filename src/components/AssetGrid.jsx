import React from 'react';
import AssetCard from './AssetCard';
import { PackageX } from 'lucide-react';

export default function AssetGrid({
  assets,
  onBorrow,
  onReturn,
  isAdmin,
  onEdit,
  onDelete,
  onClickCard,
  activeLoans = [],
  user = null
}) {
  if (assets.length === 0) {
    return (
      <div className="bg-white border border-slate-200/90 rounded-[2.5rem] p-12 text-center max-w-md mx-auto my-12 shadow-lg shadow-slate-950/5">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
          <PackageX className="w-7 h-7" />
        </div>
        <h3 className="text-slate-900 font-extrabold text-base mb-1">Aset Tidak Ditemukan</h3>
        <p className="text-slate-500 text-xs leading-relaxed">
          Coba sesuaikan kata kunci pencarian, filter status, atau pilih kategori lainnya.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {assets.map((asset) => (
        <AssetCard
          key={asset.id}
          asset={asset}
          onBorrow={onBorrow}
          onReturn={onReturn}
          isAdmin={isAdmin}
          onEdit={onEdit}
          onDelete={onDelete}
          onClickCard={onClickCard}
          activeLoans={activeLoans}
          user={user}
        />
      ))}
    </div>
  );
}
