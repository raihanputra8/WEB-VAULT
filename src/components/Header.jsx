import React from 'react';
import GoogleAuthButton from './GoogleAuthButton';

export default function Header({ activeTab, setActiveTab, borrowedCount = 0, user, setUser }) {
  return (
    <header className="sticky top-2 sm:top-3 z-50 max-w-5xl mx-auto px-1.5 sm:px-4 w-full transform-gpu">
      <div className="bg-white/95 border border-slate-200/90 rounded-full px-2 py-1 sm:px-5 sm:py-2.5 shadow-xl shadow-slate-950/5 backdrop-blur-md flex items-center justify-between gap-1 sm:gap-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-1.5 sm:gap-3 cursor-pointer group shrink-0 active:scale-95 transition-transform" onClick={() => setActiveTab('katalog')}>
          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white border border-slate-200 shadow-sm group-hover:scale-105 transition-all duration-300 flex items-center justify-center shrink-0 overflow-hidden">
            <img 
              src="/niskala-logo.png" 
              alt="NISKALA ASIA Logo" 
              className="w-full h-full object-cover rounded-full mix-blend-multiply"
            />
          </div>
          <div className="hidden md:block">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-slate-900 tracking-tight text-base block leading-none">
                NISKALA ASIA <span className="text-zinc-900 font-black">VAULT</span>
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-900 animate-pulse"></span>
            </div>
            <span className="text-[9px] text-slate-400 font-bold tracking-widest uppercase block mt-0.5">
              NISKALA Studio
            </span>
          </div>
        </div>
        
        {/* Navigation Pills (Sleek Matte Black Active State) */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <nav className="flex items-center p-0.5 sm:p-1 bg-slate-100/90 rounded-full border border-slate-200/80">
            <button 
              onClick={() => setActiveTab('katalog')}
              className={`px-2.5 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-sm font-extrabold rounded-full transition-all duration-200 active:scale-95 touch-manipulation ${
                activeTab === 'katalog' 
                  ? 'text-white bg-zinc-900 shadow-md shadow-zinc-950/20' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              Katalog
            </button>

            <button 
              onClick={() => setActiveTab('pinjaman')}
              className={`px-2.5 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-sm font-extrabold rounded-full transition-all duration-200 flex items-center gap-1 active:scale-95 touch-manipulation ${
                activeTab === 'pinjaman' 
                  ? 'text-white bg-zinc-900 shadow-md shadow-zinc-950/20' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              Pinjaman
              {borrowedCount > 0 && (
                <span className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full text-[9px] sm:text-[10px] flex items-center justify-center font-extrabold ${
                  activeTab === 'pinjaman' ? 'bg-white text-zinc-950' : 'bg-zinc-900 text-white'
                }`}>
                  {borrowedCount}
                </span>
              )}
            </button>

            <button 
              onClick={() => setActiveTab('riwayat')}
              className={`px-2.5 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-sm font-extrabold rounded-full transition-all duration-200 active:scale-95 touch-manipulation ${
                activeTab === 'riwayat' 
                  ? 'text-white bg-zinc-900 shadow-md shadow-zinc-950/20' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              Riwayat
            </button>
          </nav>

          {user && <GoogleAuthButton user={user} setUser={setUser} />}
        </div>
      </div>
    </header>
  );
}
