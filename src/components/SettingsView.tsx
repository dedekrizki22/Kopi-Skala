import React, { useState } from 'react';
import { Settings, MapPin, Clock, DollarSign, Send, Save, CheckCircle2, Sparkles } from 'lucide-react';
import { StoreSettings } from '../types';

interface SettingsViewProps {
  settings: StoreSettings;
  onSettingsSaved: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSettingsSaved
}) => {
  const [formData, setFormData] = useState<StoreSettings>({ ...settings });
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleResetLateData = async () => {
    if (!window.confirm("Konfirmasi: Apakah Anda yakin ingin mereset SELURUH data keterlambatan staf menjadi 0 menit?")) {
      return;
    }
    setIsResetting(true);
    setSuccessMsg('');
    try {
      const res = await fetch('/api/attendance/reset-late', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(data.message || 'Seluruh data keterlambatan berhasil di-reset!');
        onSettingsSaved();
      }
    } catch (err) {
      console.error('Error resetting late data:', err);
    } finally {
      setIsResetting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg('');

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setSuccessMsg('Pengaturan Outlet Kopi Skala berhasil disimpan dan aktif secara instan!');
        onSettingsSaved();
      }
    } catch (err) {
      console.error('Error saving settings:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div>
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold text-amber-400 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>KONFIGURASI SISTEM OUTLET</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-stone-100">
          Pengaturan Kedai & Geofence GPS
        </h2>
        <p className="text-stone-400 text-sm mt-0.5">
          Atur lokasi koordinat kedai Kopi Skala, radius geofencing, jam shift, serta API penggajian.
        </p>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 text-xs">
        {/* Section 1: Lokasi & Geofence */}
        <div className="space-y-4">
          <h3 className="font-bold text-stone-100 text-sm flex items-center gap-2 border-b border-stone-800 pb-3">
            <MapPin className="w-4 h-4 text-amber-500" />
            <span>1. Informasi Kedai & Koordinat Geofencing GPS</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-stone-400 mb-1 font-bold">Nama Outlet Kedai</label>
              <input
                type="text"
                value={formData.storeName}
                onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-bold">Maksimal Radius Presensi (Meter)</label>
              <input
                type="number"
                value={formData.maxRadiusMeters}
                onChange={(e) => setFormData({ ...formData, maxRadiusMeters: Number(e.target.value) })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-stone-400 mb-1 font-bold">Alamat Lengkap Outlet</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-stone-400 mb-1 font-bold">Latitude (Gps)</label>
              <input
                type="number"
                step="0.0001"
                value={formData.lat}
                onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-bold">Longitude (Gps)</label>
              <input
                type="number"
                step="0.0001"
                value={formData.lng}
                onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Shift Hours */}
        <div className="space-y-4 pt-4 border-t border-stone-800/80">
          <h3 className="font-bold text-stone-100 text-sm flex items-center gap-2 border-b border-stone-800 pb-3">
            <Clock className="w-4 h-4 text-amber-500" />
            <span>2. Aturan Jam Shift Pagi & Sore</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-stone-400 mb-1 font-bold">Shift Pagi Mulai</label>
              <input
                type="text"
                value={formData.shiftPagiStart}
                onChange={(e) => setFormData({ ...formData, shiftPagiStart: e.target.value })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2.5 text-stone-200 text-center font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-bold">Shift Pagi Selesai</label>
              <input
                type="text"
                value={formData.shiftPagiEnd}
                onChange={(e) => setFormData({ ...formData, shiftPagiEnd: e.target.value })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2.5 text-stone-200 text-center font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-bold">Shift Sore Mulai</label>
              <input
                type="text"
                value={formData.shiftSoreStart}
                onChange={(e) => setFormData({ ...formData, shiftSoreStart: e.target.value })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2.5 text-stone-200 text-center font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-bold">Shift Sore Selesai</label>
              <input
                type="text"
                value={formData.shiftSoreEnd}
                onChange={(e) => setFormData({ ...formData, shiftSoreEnd: e.target.value })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2.5 text-stone-200 text-center font-bold focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Payroll API & Denda */}
        <div className="space-y-4 pt-4 border-t border-stone-800/80">
          <h3 className="font-bold text-stone-100 text-sm flex items-center gap-2 border-b border-stone-800 pb-3">
            <DollarSign className="w-4 h-4 text-amber-500" />
            <span>3. Tarif Denda & API Webhook Penggajian</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-stone-400 mb-1 font-bold">Toleransi Keterlambatan (Menit)</label>
              <input
                type="number"
                value={formData.lateToleranceMinutes ?? 10}
                onChange={(e) => setFormData({ ...formData, lateToleranceMinutes: Number(e.target.value) })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-bold">Denda Keterlambatan (Rp / Kelipatan 10 Mnt)</label>
              <input
                type="number"
                value={formData.latePenaltyPer10Min ?? 5000}
                onChange={(e) => setFormData({ ...formData, latePenaltyPer10Min: Number(e.target.value) })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-bold">Tarif Lembur (Rp/Jam)</label>
              <input
                type="number"
                value={formData.overtimeRatePerHour}
                onChange={(e) => setFormData({ ...formData, overtimeRatePerHour: Number(e.target.value) })}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-emerald-300/80 mb-1 font-bold">URL Endpoint Webhook API Payroll Pihak Ke-3</label>
            <input
              type="text"
              value={formData.payrollWebhookUrl}
              onChange={(e) => setFormData({ ...formData, payrollWebhookUrl: e.target.value })}
              className="w-full bg-[#041a12] border border-emerald-900/80 rounded-xl px-4 py-2.5 text-emerald-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Section 4: PIN Keamanan Admin */}
        <div className="space-y-4 pt-4 border-t border-emerald-900/80">
          <h3 className="font-bold text-emerald-100 text-sm flex items-center gap-2 border-b border-emerald-900/80 pb-3">
            <Settings className="w-4 h-4 text-emerald-400" />
            <span>4. Keamanan Keanggotaan & PIN Akses Admin</span>
          </h3>

          <div>
            <label className="block text-emerald-300/80 mb-1 font-bold">PIN Akses Admin</label>
            <input
              type="text"
              maxLength={10}
              value={formData.adminPin || '1234'}
              onChange={(e) => setFormData({ ...formData, adminPin: e.target.value })}
              placeholder="1234"
              className="w-full sm:w-64 bg-[#041a12] border border-emerald-900/80 rounded-xl px-4 py-2.5 text-emerald-100 font-mono font-bold tracking-widest focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-emerald-400/60 mt-1">
              PIN ini digunakan untuk membatasi akses Dashboard, Rekap Spreadsheet, Gaji, dan Kelola Staff hanya untuk Admin yang sah.
            </p>
          </div>
        </div>

        {/* Section 5: Reset Keterlambatan (Awal Aplikasi Tanggal 15) */}
        <div className="space-y-3 pt-4 border-t border-rose-900/40 bg-rose-950/20 p-4 rounded-2xl border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-rose-300 text-xs uppercase flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-rose-400" />
                <span>Reset Data Keterlambatan (Mulai Baru)</span>
              </h4>
              <p className="text-[11px] text-rose-300/70 mt-1">
                Gunakan fitur ini untuk menghapus/mereset seluruh catatan menit keterlambatan staf menjadi 0 (Misal saat memulai aplikasi baru di tanggal 15).
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetLateData}
              disabled={isResetting}
              className="px-4 py-2.5 bg-rose-600/30 hover:bg-rose-600/50 text-rose-200 border border-rose-500/40 rounded-xl font-bold text-xs whitespace-nowrap transition-all flex items-center justify-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-rose-300" />
              <span>{isResetting ? 'Mereset...' : 'RESET SELURUH KETERLAMBATAN'}</span>
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSaving}
          className="w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-black py-4 rounded-2xl uppercase tracking-wider text-xs shadow-xl shadow-amber-900/40 flex items-center justify-center gap-2 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>SIMPAN PENGATURAN OUTLET</span>
        </button>
      </form>
    </div>
  );
};
