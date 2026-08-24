import React, { useState } from 'react';
import { Download, CheckCircle2, Clock, ArrowLeft, Search, X } from 'lucide-react';
import { getTodayLocalDate } from '../services/supabaseService';

export default function HistoryLog({ loans, assets, onBackToCatalog }) {
  const [searchQuery, setSearchQuery] = useState('');
  const returnedLoans = loans.filter((l) => l.status === 'returned');
  const getAsset = (assetId) => assets.find((a) => a.id === assetId) || {};

  const filteredHistory = returnedLoans.filter((loan) => {
    const asset = getAsset(loan.assetId);
    const q = searchQuery.toLowerCase();
    const borrower = (loan.borrowerName || loan.user_name || '').toLowerCase();
    const assetName = (asset.name || loan.asset_name || '').toLowerCase();
    const assetCode = (asset.asset_code || '').toLowerCase();
    return borrower.includes(q) || assetName.includes(q) || assetCode.includes(q);
  });

  // Fungsi Export ke CSV
  const handleExportCSV = () => {
    if (returnedLoans.length === 0) return;

    const headers = ['ID Transaksi,Kode Aset,Nama Barang,Peminjam,Tgl Pinjam,Batas Kembali,Tgl Pengembalian Riil,Keperluan'];
    const rows = returnedLoans.map((l) => {
      const a = getAsset(l.assetId);
      const borrower = l.borrowerName || l.user_name || '-';
      const borrowDate = l.borrowDate || l.borrow_date || '-';
      const returnDate = l.expectedReturnDate || l.return_date || '-';
      const actualReturn = l.actualReturnDate || '-';
      const purpose = l.purpose || '-';
      const assetCode = a.asset_code || '-';
      const assetName = a.name || l.asset_name || 'Aset Dihapus';
      return `"${l.id}","${assetCode}","${assetName}","${borrower}","${borrowDate}","${returnDate}","${actualReturn}","${purpose}"`;
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rekap_peminjaman_niskala_${getTodayLocalDate()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">Riwayat Pengembalian</h2>
          <p className="text-xs text-slate-500">Arsip pencatatan aset yang telah selesai dipinjam dan kembali ke studio.</p>
        </div>
        <div className="flex items-center gap-2">
          {returnedLoans.length > 0 && (
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white bg-zinc-900 hover:bg-black px-4 py-2 rounded-full transition shadow-md shadow-zinc-950/20 active:scale-95"
            >
              <Download size={13} /> Export CSV
            </button>
          )}
          <button
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 hover:text-slate-900 px-4 py-2 rounded-full bg-white border border-slate-200 hover:bg-slate-50 transition shadow-sm"
          >
            <ArrowLeft size={14} /> Kembali
          </button>
        </div>
      </div>

      {returnedLoans.length > 0 && (
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari riwayat pengembalian (nama barang, peminjam, kode)..."
            className="w-full pl-11 pr-10 py-3 bg-white border border-slate-200 rounded-full text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-full"
            >
              <X size={13} />
            </button>
          )}
        </div>
      )}

      {filteredHistory.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200/80 rounded-[2.5rem] p-8 shadow-lg shadow-slate-950/5">
          <Clock size={40} className="mx-auto text-slate-400 mb-3" />
          <h3 className="text-base font-bold text-slate-900">
            {searchQuery ? 'Hasil Pencarian Tidak Ditemukan' : 'Belum Ada Riwayat'}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {searchQuery ? 'Coba ubah kata kunci pencarian.' : 'Transaksi yang sudah dikembalikan akan otomatis tercatat di sini.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-[2rem] overflow-hidden shadow-lg shadow-slate-950/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-extrabold uppercase tracking-widest text-[10px]">
                  <th className="py-4 px-5">Barang & Kode</th>
                  <th className="py-4 px-5">Peminjam</th>
                  <th className="py-4 px-5">Tgl Pinjam</th>
                  <th className="py-4 px-5">Tgl Kembali</th>
                  <th className="py-4 px-5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredHistory.map((loan) => {
                  const asset = getAsset(loan.assetId);
                  return (
                    <tr key={loan.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-5 font-bold text-slate-900">
                        <div>{asset.name || loan.asset_name || 'Aset Dihapus'}</div>
                        <span className="text-[10px] text-slate-400 font-mono tracking-wider">{asset.asset_code || 'ASET'}</span>
                      </td>
                      <td className="py-4 px-5 text-slate-700 font-semibold">{loan.borrowerName || loan.user_name || '-'}</td>
                      <td className="py-4 px-5 text-slate-500">{loan.borrowDate || loan.borrow_date || '-'}</td>
                      <td className="py-4 px-5 text-slate-500">{loan.actualReturnDate || loan.expectedReturnDate || loan.return_date || '-'}</td>
                      <td className="py-4 px-5 text-center">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-600 border border-emerald-200">
                          <CheckCircle2 size={12} /> Selesai
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

