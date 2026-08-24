import React from 'react';
import AssetCard from './AssetCard';
import { PackageX } from 'lucide-react';

export default function AssetGrid({ assets, onBorrow, onReturn, isAdmin, onEdit, onDelete, activeLoans = [], user = null }) {
  if (assets.length === 0) {
    return (
      <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center max-w-md mx-auto my-12">
        <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-4 text-neutral-400">
          <PackageX className="w-6 h-6" />
        </div>
        <h3 className="text-neutral-900 font-semibold text-base mb-1">Aset Tidak Ditemukan</h3>
        <p className="text-neutral-500 text-xs">
          Coba sesuaikan kata kunci pencarian atau pilih kategori lainnya.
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
          activeLoans={activeLoans}
          user={user}
        />
      ))}
    </div>
  );
}

