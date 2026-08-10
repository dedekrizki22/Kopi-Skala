import React, { useState } from 'react';
import { ShieldCheck, Lock, X, AlertCircle, KeyRound } from 'lucide-react';
import { StoreSettings } from '../types';

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  settings: StoreSettings;
  targetTabName?: string;
}

export const AdminPinModal: React.FC<AdminPinModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  settings,
  targetTabName = 'Dashboard Admin'
}) => {
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const correctPin = settings.adminPin || '1234';

    if (pinInput.trim() === correctPin) {
      setErrorMsg('');
      setPinInput('');
      onSuccess();
    } else {
      setErrorMsg('PIN Admin tidak valid. Silakan coba lagi.');
    }
  };

  return (
    <div className="fixed inset-0 z-[5000] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#082b1d] border border-emerald-800 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 relative shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-emerald-300/70 hover:text-white p-2 rounded-xl bg-emerald-950 border border-emerald-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-black text-emerald-100 uppercase tracking-tight">
              Akses Khusus Admin
            </h3>
            <p className="text-xs text-emerald-300/70 mt-1">
              Masukkan PIN Admin untuk mengakses <strong className="text-emerald-200">{targetTabName}</strong>
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-rose-500/15 border border-rose-500/30 text-rose-200 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-emerald-300/80 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
              <span>PIN Keamanan Admin</span>
            </label>
            <input
              type="password"
              maxLength={10}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Masukkan PIN (default: 1234)"
              autoFocus
              className="w-full bg-[#041a12] border border-emerald-900/80 rounded-2xl px-4 py-3.5 text-center text-lg font-mono font-bold tracking-[0.3em] text-emerald-100 placeholder:text-emerald-500/40 placeholder:tracking-normal placeholder:text-xs focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div className="bg-emerald-950/60 border border-emerald-900/80 p-3 rounded-2xl text-[11px] text-emerald-300/70 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-200">Petunjuk Penggunaan:</p>
              <p className="mt-0.5">PIN default adalah <code className="bg-emerald-900/80 px-1.5 py-0.5 rounded text-emerald-200 font-mono">1234</code>. PIN dapat diubah kapan saja pada menu Pengaturan Outlet.</p>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black py-4 rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-emerald-950/50 transition-all active:scale-[0.99]"
          >
            VERIFIKASI & MASUK ADMIN
          </button>
        </form>
      </div>
    </div>
  );
};
