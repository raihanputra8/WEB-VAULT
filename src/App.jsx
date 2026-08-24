import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import AssetGrid from './components/AssetGrid';
import LoanList from './components/LoanList';
import BorrowModal from './components/BorrowModal';
import AddAssetModal from './components/AddAssetModal';
import EditAssetModal from './components/EditAssetModal';
import HistoryLog from './components/HistoryLog';
import GoogleAuthButton from './components/GoogleAuthButton';
import { INITIAL_ASSETS, INITIAL_LOANS } from './data/mockData';
import { isSupabaseConfigured } from './lib/supabaseClient';
import { 
  getAssets, 
  getLoans, 
  addAssetToDb, 
  updateAssetInDb,
  deleteAssetFromDb,
  addLoanToDb, 
  returnLoanInDb, 
  syncUserToDb,
  getTodayLocalDate
} from './services/supabaseService';
import { CheckCircle2, Sparkles, RotateCcw, Plus, Database, Lock, ShieldAlert, Package, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('katalog'); // 'katalog' | 'pinjaman' | 'riwayat'

  // Logged-in User state
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('niskala_user');
      if (savedUser) return JSON.parse(savedUser);
    } catch (e) {
      console.error('Failed to load user from localStorage', e);
    }
    return null;
  });

  const [assets, setAssets] = useState([]);
  const [loans, setLoans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Sync logged-in user to Supabase users table & sync role to local state
  useEffect(() => {
    if (user) {
      syncUserToDb(user).then((syncedUser) => {
        if (syncedUser && syncedUser.role !== user.role) {
          setUser(syncedUser);
          localStorage.setItem('niskala_user', JSON.stringify(syncedUser));
        }
      });
    }
  }, [user?.email, user?.sub]);

  // Role check: strictly 'admin'
  const isAdmin = user ? user.role === 'admin' : false;

  // Load initial data from Supabase or localStorage
  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true);
      const fetchedAssets = await getAssets();
      const fetchedLoans = await getLoans();
      setAssets(fetchedAssets);
      setLoans(fetchedLoans);
      setIsLoading(false);
    }
    loadInitialData();
  }, []);

  // Search & Category Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal & Notification Toast States
  const [selectedAssetForBorrow, setSelectedAssetForBorrow] = useState(null);
  const [isAddAssetOpen, setIsAddAssetOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Dynamic Categories automatically computed from current assets
  const dynamicCategories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(assets.map((a) => a.category).filter(Boolean))
    );
    return ['All', ...uniqueCategories];
  }, [assets]);

  // Sync to localStorage
  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem('niskala_assets', JSON.stringify(assets));
      } catch (e) {
        console.error('Error saving assets to localStorage', e);
      }
    }
  }, [assets, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem('niskala_loans', JSON.stringify(loans));
      } catch (e) {
        console.error('Error saving loans to localStorage', e);
      }
    }
  }, [loans, isLoading]);

  // Filter Assets by search & category
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesSearch =
        asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.asset_code.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' || asset.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [assets, searchQuery, selectedCategory]);

  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handler Tambah Aset Baru
  const handleAddAsset = async (newAsset) => {
    const updatedAssets = [newAsset, ...assets];
    setAssets(updatedAssets);
    localStorage.setItem('niskala_assets', JSON.stringify(updatedAssets));
    await addAssetToDb(newAsset);
    showNotification(`Berhasil menambahkan aset ${newAsset.name}`);
  };

  // Handler Edit Aset
  const handleUpdateAsset = async (updatedAsset) => {
    const updatedAssets = assets.map((a) => (a.id === updatedAsset.id ? updatedAsset : a));
    setAssets(updatedAssets);
    localStorage.setItem('niskala_assets', JSON.stringify(updatedAssets));
    await updateAssetInDb(updatedAsset);
    showNotification(`Berhasil mengupdate aset ${updatedAsset.name}`);
  };

  // Handler Hapus Aset
  const handleDeleteAsset = async (assetToDelete) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus aset "${assetToDelete.name}"?`)) {
      const updatedAssets = assets.filter((a) => a.id !== assetToDelete.id);
      setAssets(updatedAssets);
      localStorage.setItem('niskala_assets', JSON.stringify(updatedAssets));
      await deleteAssetFromDb(assetToDelete.id);
      showNotification(`Aset "${assetToDelete.name}" telah dihapus.`);
    }
  };

  // Handler Pinjam
  const handleConfirmBorrow = async (loanData) => {
    const newLoan = {
      id: Date.now().toString(),
      ...loanData,
      borrowerEmail: loanData.borrowerEmail || user?.email || '',
      status: 'active'
    };

    const updatedLoans = [newLoan, ...loans];
    
    // Check if total quantity reached
    const targetAsset = assets.find((a) => a.id === loanData.assetId);
    const totalQty = targetAsset ? (targetAsset.quantity || 1) : 1;
    const activeCount = updatedLoans.filter((l) => l.assetId === loanData.assetId && l.status === 'active').length;
    
    const updatedAssets = assets.map((a) => 
      a.id === loanData.assetId 
        ? { ...a, status: activeCount >= totalQty ? 'borrowed' : 'available' } 
        : a
    );

    setLoans(updatedLoans);
    setAssets(updatedAssets);
    await addLoanToDb(newLoan);

    setSelectedAssetForBorrow(null);
    showNotification(`Berhasil meminjam ${targetAsset ? targetAsset.name : 'barang'}`);
  };

  // Handler Kembalikan
  const handleReturnAsset = async (loanId, assetId) => {
    const todayStr = getTodayLocalDate();
    let targetLoanId = loanId;
    let targetAssetId = assetId;

    // If loanId not passed directly, find active loan matching assetId
    if (!targetLoanId && targetAssetId) {
      const matchLoan = loans.find(
        (l) => l.assetId === targetAssetId && l.status === 'active' &&
        ((user?.name && l.borrowerName === user.name) || (user?.email && l.borrowerEmail === user.email) || isAdmin)
      );
      if (matchLoan) targetLoanId = matchLoan.id;
    }

    const updatedLoans = loans.map((l) =>
      l.id === targetLoanId
        ? { ...l, status: 'returned', actualReturnDate: todayStr }
        : l
    );

    // Calculate remaining active loans for this asset
    const remainingActive = updatedLoans.filter(
      (l) => l.assetId === targetAssetId && l.status === 'active'
    ).length;

    const targetAsset = assets.find((a) => a.id === targetAssetId);
    const totalQty = targetAsset ? (targetAsset.quantity || 1) : 1;

    const updatedAssets = assets.map((a) =>
      a.id === targetAssetId
        ? { ...a, status: remainingActive < totalQty ? 'available' : 'borrowed' }
        : a
    );

    setLoans(updatedLoans);
    setAssets(updatedAssets);
    await returnLoanInDb(targetLoanId, targetAssetId);

    showNotification(`Berhasil mengembalikan ${targetAsset ? targetAsset.name : 'barang'}`);
  };

  // Reset Data Demo
  const handleResetData = () => {
    if (window.confirm('Reset data ke kondisi awal demo?')) {
      localStorage.removeItem('niskala_assets');
      localStorage.removeItem('niskala_loans');
      setAssets(INITIAL_ASSETS);
      setLoans(INITIAL_LOANS);
      setSelectedCategory('All');
      showNotification('Data telah direset ke kondisi awal');
    }
  };

  // Summary Stats Computed Values
  const stats = useMemo(() => {
    const totalUnits = assets.reduce((sum, a) => sum + (a.quantity || 1), 0);
    const activeLoansCount = loans.filter((l) => l.status === 'active').length;
    const availableUnits = Math.max(0, totalUnits - activeLoansCount);

    const userActiveCount = loans.filter(
      (l) =>
        l.status === 'active' &&
        ((user?.name && l.borrowerName?.toLowerCase() === user.name.toLowerCase()) ||
          (user?.email && l.borrowerEmail?.toLowerCase() === user.email.toLowerCase()))
    ).length;

    return { total: totalUnits, available: availableUnits, active: activeLoansCount, userActive: userActiveCount };
  }, [assets, loans, user]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-slate-800 font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Navbar Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        borrowedCount={isAdmin ? stats.active : stats.userActive}
        user={user}
        setUser={setUser}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 flex flex-col justify-center">
        {!user ? (
          /* Locked Access Screen if NOT logged in */
          <div className="max-w-md mx-auto w-full my-auto text-center bg-white border border-slate-200/90 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 shadow-2xl shadow-slate-950/5">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-zinc-900 text-white mx-auto flex items-center justify-center mb-4 sm:mb-5 shadow-lg shadow-zinc-950/20">
              <Lock className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>

            <span className="px-3.5 py-1 rounded-full text-[9px] sm:text-[10px] font-extrabold bg-slate-100 text-slate-800 uppercase tracking-widest border border-slate-200">
              Akses Terkunci • NISKALA VAULT
            </span>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 mt-3 sm:mt-4">
              Silakan Login Terlebih Dahulu
            </h2>
            
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Pencatatan sirkulasi dan penggunaan aset studio internal NISKALA ASIA secara real-time.
            </p>

            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col items-center gap-3">
              <GoogleAuthButton user={user} setUser={setUser} />
              
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-2 font-medium">
                <ShieldAlert size={14} className="text-zinc-900" />
                <span>Masukan nama, email, dan password Anda untuk masuk</span>
              </div>
            </div>
          </div>
        ) : (
          /* Unlocked Content if logged in */
          <>
            {/* Banner Studio NISKALA (Sleek Matte Black Luxury Minimalist UI) */}
            <div className="mb-3 sm:mb-6 p-3.5 sm:p-6 md:p-8 bg-white border border-slate-200/80 rounded-[1.5rem] sm:rounded-[2.5rem] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-6 shadow-xl shadow-slate-950/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-72 h-72 bg-slate-900/5 rounded-full filter blur-3xl pointer-events-none"></div>

              <div className="flex items-center gap-3 z-10 w-full sm:w-auto justify-between sm:justify-start">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 sm:w-14 sm:h-14 rounded-full bg-white border border-slate-200 shrink-0 flex items-center justify-center shadow-sm overflow-hidden p-0.5">
                    <img 
                      src="/niskala-logo.png" 
                      alt="Niskala Asia Logo" 
                      className="w-full h-full object-cover rounded-full mix-blend-multiply"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5">
                      <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold bg-zinc-900 text-white tracking-wider uppercase shadow-sm shadow-zinc-950/20">
                        NISKALA VAULT
                      </span>
                      {isSupabaseConfigured ? (
                        <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 items-center gap-1">
                          <Database className="w-3 h-3 text-emerald-500" /> Cloud Connected
                        </span>
                      ) : (
                        <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200 items-center gap-1">
                          <Database className="w-3 h-3 text-slate-400" /> Local Storage Sync
                        </span>
                      )}
                    </div>
                    <h1 className="text-sm sm:text-xl md:text-2xl font-black tracking-tight text-slate-900 leading-tight">
                      Katalog Aset Studio
                    </h1>
                  </div>
                </div>

                {/* Mobile action buttons inline */}
                <div className="flex items-center gap-1.5 sm:hidden">
                  {isAdmin && (
                    <button
                      onClick={() => setIsAddAssetOpen(true)}
                      className="px-3 py-1.5 bg-zinc-900 text-white text-[11px] font-extrabold rounded-full shadow-md active:scale-95 flex items-center gap-1"
                      title="Tambah Aset"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah</span>
                    </button>
                  )}
                  <button
                    onClick={handleResetData}
                    className="p-1.5 text-slate-500 hover:text-slate-900 bg-slate-100 rounded-full border border-slate-200"
                    title="Reset Demo"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Desktop action buttons */}
              <div className="hidden sm:flex items-center gap-2 sm:gap-2.5 z-10">
                {isAdmin && (
                  <button
                    onClick={() => setIsAddAssetOpen(true)}
                    className="px-4 py-2 sm:px-5 sm:py-2.5 bg-zinc-900 hover:bg-black text-white text-xs font-extrabold rounded-full transition-all duration-200 flex items-center gap-1.5 shadow-md shadow-zinc-950/20 active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    Tambah Aset
                  </button>
                )}

                <button
                  onClick={handleResetData}
                  title="Reset data demo"
                  className="px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-full transition flex items-center gap-1.5 shadow-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Demo
                </button>
              </div>
            </div>

            {/* Dashboard Inventory Stats Summary */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-8">
              <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-[2rem] p-2 sm:p-5 flex flex-col sm:flex-row items-center text-center sm:text-left gap-1 sm:gap-4 shadow-md shadow-slate-950/5 hover:border-slate-400 transition">
                <div className="w-7 h-7 sm:w-12 sm:h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 shadow-inner">
                  <Package className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-wider">Total</div>
                  <div className="text-xs sm:text-xl font-black text-slate-900">{stats.total} <span className="text-[9px] sm:text-xs font-medium text-slate-400">Unit</span></div>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-[2rem] p-2 sm:p-5 flex flex-col sm:flex-row items-center text-center sm:text-left gap-1 sm:gap-4 shadow-md shadow-slate-950/5 hover:border-emerald-200 transition">
                <div className="w-7 h-7 sm:w-12 sm:h-12 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-wider">Tersedia</div>
                  <div className="text-xs sm:text-xl font-black text-emerald-600">{stats.available} <span className="text-[9px] sm:text-xs font-medium text-slate-400">Siap</span></div>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-[2rem] p-2 sm:p-5 flex flex-col sm:flex-row items-center text-center sm:text-left gap-1 sm:gap-4 shadow-md shadow-slate-950/5 hover:border-slate-400 transition">
                <div className="w-7 h-7 sm:w-12 sm:h-12 rounded-full bg-slate-100 text-slate-900 border border-slate-200 flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-wider">Dipinjam</div>
                  <div className="text-xs sm:text-xl font-black text-slate-900">{stats.active} <span className="text-[9px] sm:text-xs font-medium text-slate-400">Aktif</span></div>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="py-20 text-center text-xs text-slate-400 animate-pulse font-medium">
                Memuat data aset NISKALA VAULT...
              </div>
            ) : (
              <>
                {activeTab === 'katalog' && (
                  <div>
                    {/* Search Bar & Dynamic Filter Kategori Horizontal */}
                    <SearchBar
                      searchQuery={searchQuery}
                      setSearchQuery={setSearchQuery}
                      selectedCategory={selectedCategory}
                      setSelectedCategory={setSelectedCategory}
                      categories={dynamicCategories}
                    />

                    {/* Grid 3 Kolom Card Barang Studio */}
                    <AssetGrid
                      assets={filteredAssets}
                      onBorrow={(asset) => setSelectedAssetForBorrow(asset)}
                      onReturn={(asset, targetLoan) => {
                        const activeLoan = targetLoan || loans.find(l => l.assetId === asset.id && l.status === 'active');
                        handleReturnAsset(activeLoan ? activeLoan.id : '', asset.id);
                      }}
                      isAdmin={isAdmin}
                      onEdit={(asset) => setEditingAsset(asset)}
                      onDelete={(asset) => handleDeleteAsset(asset)}
                      activeLoans={loans}
                      user={user}
                    />
                  </div>
                )}

                {activeTab === 'pinjaman' && (
                  <LoanList
                    loans={loans}
                    assets={assets}
                    onReturn={handleReturnAsset}
                    onBackToCatalog={() => setActiveTab('katalog')}
                    user={user}
                    isAdmin={isAdmin}
                  />
                )}

                {activeTab === 'riwayat' && (
                  <HistoryLog
                    loans={loans}
                    assets={assets}
                    onBackToCatalog={() => setActiveTab('katalog')}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 py-6 bg-white/70 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <img src="/niskala-logo.png" alt="Niskala Asia Logo" className="w-5 h-5 object-contain" />
            <span className="font-semibold text-slate-600">&copy; {new Date().getFullYear()} NISKALA ASIA. All rights reserved.</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400 font-medium">Poulls.Vault Studio Platform</span>
        </div>
      </footer>

      {/* Borrow Confirmation Modal */}
      {selectedAssetForBorrow && (
        <BorrowModal
          asset={selectedAssetForBorrow}
          onClose={() => setSelectedAssetForBorrow(null)}
          onConfirm={handleConfirmBorrow}
          user={user}
        />
      )}

      {/* Add Asset Modal */}
      {isAdmin && (
        <AddAssetModal
          isOpen={isAddAssetOpen}
          onClose={() => setIsAddAssetOpen(false)}
          onAddAsset={handleAddAsset}
          existingCategories={dynamicCategories.filter((c) => c !== 'All')}
        />
      )}

      {/* Edit Asset Modal */}
      {isAdmin && editingAsset && (
        <EditAssetModal
          isOpen={Boolean(editingAsset)}
          asset={editingAsset}
          onClose={() => setEditingAsset(null)}
          onUpdateAsset={handleUpdateAsset}
          existingCategories={dynamicCategories.filter((c) => c !== 'All')}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-full shadow-2xl flex items-center gap-3 text-xs font-bold border border-slate-800 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-rose-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

