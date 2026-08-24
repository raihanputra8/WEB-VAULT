import React, { useState } from 'react';
import { GoogleLogin, googleLogout } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { LogOut, ShieldCheck, LogIn, X, User, Mail, Lock, Eye, EyeOff, UserPlus } from 'lucide-react';
import { syncUserToDb } from '../services/supabaseService';

export default function GoogleAuthButton({ user, setUser, onLoginSuccess, onLogout }) {
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false); // false = Login, true = Register

  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualPassword, setManualPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('user'); // 'user' (Staf) or 'admin'

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const resetForm = () => {
    setManualName('');
    setManualEmail('');
    setManualPassword('');
    setConfirmPassword('');
    setErrorMessage('');
    setShowPassword(false);
    setSelectedRole('user');
  };

  const handleSuccess = async (credentialResponse) => {
    try {
      if (credentialResponse?.credential) {
        const decoded = jwtDecode(credentialResponse.credential);
        let userData = {
          name: decoded.name || decoded.given_name || 'User Niskala',
          email: decoded.email || '',
          picture: decoded.picture || '',
          sub: decoded.sub || '',
          role: selectedRole || 'user'
        };
        const syncedUser = await syncUserToDb(userData);
        if (syncedUser) userData = syncedUser;
        setUser(userData);
        localStorage.setItem('niskala_user', JSON.stringify(userData));
        if (onLoginSuccess) onLoginSuccess(userData);
      }
    } catch (error) {
      console.error('Failed to decode Google JWT token', error);
      setIsManualModalOpen(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!manualName.trim()) {
      setErrorMessage('Nama lengkap wajib diisi!');
      return;
    }

    if (!manualPassword.trim()) {
      setErrorMessage('Password wajib diisi!');
      return;
    }

    if (isRegisterMode) {
      if (manualPassword.length < 4) {
        setErrorMessage('Password minimal 4 karakter!');
        return;
      }
      if (manualPassword !== confirmPassword) {
        setErrorMessage('Konfirmasi password tidak cocok!');
        return;
      }
    }

    let userData = {
      name: manualName.trim(),
      email: manualEmail.trim() || `${manualName.trim().toLowerCase().replace(/\s+/g, '.')}@niskalaasia.com`,
      picture: '',
      sub: Date.now().toString(),
      role: selectedRole || 'user'
    };

    const syncedUser = await syncUserToDb(userData);
    if (syncedUser) userData = syncedUser;

    setUser(userData);
    localStorage.setItem('niskala_user', JSON.stringify(userData));
    setIsManualModalOpen(false);
    resetForm();

    if (onLoginSuccess) onLoginSuccess(userData);
  };

  const handleLogoutClick = () => {
    try {
      googleLogout();
    } catch (e) { }
    setUser(null);
    localStorage.removeItem('niskala_user');
    if (onLogout) onLogout();
  };

  // If user is logged in
  if (user) {
    const isUserAdmin = user.role === 'admin';
    return (
      <div className="flex items-center gap-1 sm:gap-2 bg-white border border-slate-200/90 pl-1 pr-1.5 sm:pl-1.5 sm:pr-3 py-1 sm:py-1.5 rounded-full shadow-md shrink-0">
        {user.picture ? (
          <img
            src={user.picture}
            alt={user.name}
            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover border border-slate-300 shadow-sm"
          />
        ) : (
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-zinc-900 text-white flex items-center justify-center font-extrabold text-[11px] sm:text-xs shadow-md">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
        )}
        <div className="text-left hidden lg:block">
          <div className="text-xs font-bold text-slate-800 leading-tight flex items-center gap-1.5">
            <span>{user.name}</span>
            <span className={`text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wider ${
              isUserAdmin ? 'bg-zinc-900 text-white shadow-sm' : 'bg-slate-100 text-slate-800 border border-slate-200'
            }`}>
              {isUserAdmin ? 'ADMIN' : 'STAF'}
            </span>
          </div>
          <div className="text-[9px] text-slate-400 leading-none truncate max-w-[120px] mt-0.5 font-medium">
            {user.email}
          </div>
        </div>
        <button
          onClick={handleLogoutClick}
          className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          title="Keluar / Logout"
        >
          <LogOut size={13} />
        </button>
      </div>
    );
  }

  const hasClientId = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

  return (
    <>
      <div className="flex items-center gap-2">
        {hasClientId && (
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => setIsManualModalOpen(true)}
            shape="circle"
            size="medium"
            text="signin_with"
            locale="id"
          />
        )}
        <button
          onClick={() => {
            setIsRegisterMode(false);
            setIsManualModalOpen(true);
          }}
          className="px-4.5 py-2 bg-zinc-900 hover:bg-black text-white text-xs font-extrabold rounded-full transition-all duration-200 flex items-center gap-1.5 shadow-md shadow-zinc-950/20 active:scale-95"
          title="Login / Daftar Akun Staf Niskala"
        >
          <LogIn size={14} />
          Login Staf
        </button>
      </div>

      {/* Modal Sign In / Register Form */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/90 rounded-[2.5rem] max-w-sm w-full p-6 shadow-2xl shadow-slate-950/10 animate-in fade-in zoom-in-95 duration-150 text-slate-800">
            <div className="flex items-start justify-between pb-3.5 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">NISKALA ASIA</span>
                <h3 className="text-base font-black text-slate-900">
                  {isRegisterMode ? 'Daftar Akun Baru Staf' : 'Login Staf Studio'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsManualModalOpen(false);
                  resetForm();
                }}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Masukan Nama Anda"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Email Staf (Opsional)
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    placeholder="Masukan Email Anda"
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Masukan Password Anda"
                    value={manualPassword}
                    onChange={(e) => setManualPassword(e.target.value)}
                    className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* Confirm password only in Register mode */}
              {isRegisterMode && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Konfirmasi Password
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Masukan Ulang Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition"
                    />
                  </div>
                </div>
              )}

              {/* Role Selection (Staf User vs Admin) */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Tipe Akses Akun
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 border border-slate-200 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('user')}
                    className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                      selectedRole === 'user'
                        ? 'bg-zinc-900 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Staf Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('admin')}
                    className={`py-1.5 px-3 rounded-xl text-xs font-extrabold transition-all ${
                      selectedRole === 'admin'
                        ? 'bg-zinc-900 text-white shadow-md shadow-zinc-950/20'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Admin Studio
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-xs font-medium">
                  {errorMessage}
                </div>
              )}

              {/* Mode Switcher Link */}
              <div className="text-center pt-1">
                {isRegisterMode ? (
                  <p className="text-xs text-slate-500">
                    Sudah punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setIsRegisterMode(false);
                        setErrorMessage('');
                      }}
                      className="font-bold text-zinc-900 underline hover:text-black"
                    >
                      Login di sini
                    </button>
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Belum punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setIsRegisterMode(true);
                        setErrorMessage('');
                      }}
                      className="font-bold text-zinc-900 underline hover:text-black"
                    >
                      Daftar Akun Baru
                    </button>
                  </p>
                )}
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsManualModalOpen(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-extrabold text-white bg-zinc-900 hover:bg-black rounded-full transition shadow-md shadow-zinc-950/20 active:scale-95 flex items-center gap-1.5"
                >
                  {isRegisterMode ? <UserPlus size={14} /> : <LogIn size={14} />}
                  {isRegisterMode ? 'Daftar Sekarang' : 'Masuk Sekarang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
