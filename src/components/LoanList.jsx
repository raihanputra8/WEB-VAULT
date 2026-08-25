import React, { useState } from 'react';
import { Calendar, User, Clock, ArrowLeft, CheckCircle, Search, X, Tag, FileText, Download } from 'lucide-react';
import { getTodayLocalDate } from '../services/supabaseService';

export default function LoanList({ loans, assets, onReturn, onBackToCatalog, user = null, isAdmin = false }) {
  const [searchQuery, setSearchQuery] = useState('');
  const todayStr = getTodayLocalDate();

  const activeLoans = loans.filter((l) => l.status === 'active');
  const getAsset = (assetId) => assets.find((a) => a.id === assetId) || {};

  const filteredLoans = activeLoans.filter((loan) => {
    const asset = getAsset(loan.assetId);
    const q = searchQuery.toLowerCase();
    const borrower = (loan.borrowerName || loan.user_name || '').toLowerCase();
    const assetName = (asset.name || loan.asset_name || '').toLowerCase();
    const assetCode = (asset.asset_code || '').toLowerCase();
    return borrower.includes(q) || assetName.includes(q) || assetCode.includes(q);
  });

  const handleExportCSV = () => {
    if (activeLoans.length === 0) return;

    const headers = ['ID Transaksi,Kode Aset,Nama Barang,Peminjam,Email Peminjam,Tgl Pinjam,Keperluan,Status'];
    const rows = activeLoans.map((l) => {
      const a = getAsset(l.assetId);
      const borrower = l.borrowerName || l.user_name || '-';
      const email = l.borrowerEmail || l.user_email || '-';
      const borrowDate = l.borrowDate || l.borrow_date || '-';
      const purpose = l.purpose || '-';
      const assetCode = a.asset_code || '-';
      const assetName = a.name || l.asset_name || 'Aset Dihapus';
      return `"${l.id}","${assetCode}","${assetName}","${borrower}","${email}","${borrowDate}","${purpose}","Dipinjam Aktif"`;
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `pinjaman_aktif_niskala_${getTodayLocalDate()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header View */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">Pinjaman Aktif Studio</h2>
          <p className="text-xs text-slate-500">Daftar pencatatan sirkulasi barang yang sedang dibawa / dipinjam pengguna.</p>
        </div>
        <div className="flex items-center gap-2">
          {activeLoans.length > 0 && (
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

      {/* Search Input */}
      {activeLoans.length > 0 && (
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan nama barang, peminjam, atau kode aset..."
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

      {/* Loan List */}
      {filteredLoans.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200/80 rounded-[2.5rem] p-8 shadow-lg shadow-slate-950/5">
          <CheckCircle size={40} className="mx-auto text-emerald-500 mb-3 animate-pulse" />
          <h3 className="text-base font-bold text-slate-900">
            {searchQuery ? 'Hasil Pencarian Tidak Ditemukan' : 'Tidak Ada Pinjaman Aktif'}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {searchQuery ? 'Coba ubah kata kunci pencarian.' : 'Semua aset studio saat ini berada di tempat dan siap dipinjam.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLoans.map((loan) => {
            const asset = getAsset(loan.assetId);
            const returnDueDate = loan.expectedReturnDate || loan.return_date || '-';
            const borrowDate = loan.borrowDate || loan.borrow_date || '-';
            const borrowerName = loan.borrowerName || loan.user_name || 'Peminjam';
            const borrowerEmail = loan.borrowerEmail || loan.user_email || '';
            const purpose = loan.purpose || '';

            const canReturnThisLoan =
              isAdmin ||
              (user?.name && borrowerName.toLowerCase() === user.name.toLowerCase()) ||
              (user?.email && borrowerEmail.toLowerCase() === user.email.toLowerCase());

            return (
              <div
                key={loan.id}
                className="bg-white border border-slate-200/90 rounded-[2rem] p-4 sm:p-5 shadow-lg shadow-slate-950/5 hover:border-slate-400 transition-all duration-300 flex flex-col gap-4"
              >
                {/* Upper Section */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      <img
                        src={asset.image_url || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200&q=80'}
                        alt={asset.name || 'Asset'}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-slate-200 bg-slate-100 shadow-sm"
                      />
                      <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                        Dipinjam
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                          {asset.asset_code || 'ASET-00'}
                        </span>
                        {asset.category && (
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            • {asset.category}
                          </span>
                        )}
                      </div>
                      <h3 className="font-black text-base text-slate-900 leading-snug">
                        {asset.name || loan.asset_name || 'Nama Barang Studio'}
                      </h3>
                      {asset.condition && (
                        <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                          Kondisi: {asset.condition}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="w-full md:w-auto bg-slate-50 border border-slate-200/80 rounded-2xl p-3 flex items-center justify-between md:justify-start gap-3 shrink-0">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-zinc-900 text-white flex items-center justify-center font-black text-xs shadow-sm">
                        {borrowerName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none mb-1">
                          Peminjam
                        </div>
                        <div className="text-xs font-black text-slate-900 leading-none">
                          {borrowerName}
                        </div>
                        {borrowerEmail && (
                          <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                            {borrowerEmail}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lower Section */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full border border-slate-200/70 font-semibold">
                      <Clock size={13} className="text-slate-400" />
                      <span className="text-slate-400 text-[11px]">Pinjam:</span>
                      <span className="font-bold">{borrowDate}</span>
                    </div>

                    {purpose && (
                      <div className="w-full sm:w-auto text-[11px] text-slate-500 italic mt-1 sm:mt-0 flex items-center gap-1">
                        <FileText size={12} className="text-slate-400 shrink-0" />
                        <span>"{purpose}"</span>
                      </div>
                    )}
                  </div>

                  <div className="w-full sm:w-auto self-end sm:self-center">
                    {canReturnThisLoan ? (
                      <button
                        onClick={() => onReturn(loan.id, loan.assetId || loan.asset_id)}
                        className="w-full sm:w-auto px-5 py-2.5 text-xs font-extrabold text-white bg-zinc-900 hover:bg-black rounded-full transition-all duration-200 shadow-md shadow-zinc-950/20 whitespace-nowrap active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle size={14} /> Kembalikan Barang
                      </button>
                    ) : (
                      <span className="block text-center text-[11px] font-semibold text-slate-500 bg-slate-100 px-3.5 py-2 rounded-full border border-slate-200 whitespace-nowrap">
                        Dipinjam oleh {borrowerName}
                      </span>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
