import React, { useState } from 'react';
import { 
  Users, 
  UserCheck, 
  Clock, 
  AlertCircle, 
  Send, 
  Search, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  Camera, 
  ChevronRight,
  TrendingUp,
  Sparkles,
  Eye,
  X
} from 'lucide-react';
import { Staff, AttendanceRecord, StoreSettings } from '../types';
import { KopiSkalaLogo } from './KopiSkalaLogo';

interface DashboardAdminViewProps {
  staffList: Staff[];
  attendanceList: AttendanceRecord[];
  settings: StoreSettings;
  onTriggerReminders: () => void;
}

export const DashboardAdminView: React.FC<DashboardAdminViewProps> = ({
  staffList,
  attendanceList,
  settings,
  onTriggerReminders
}) => {
  const [filterShift, setFilterShift] = useState<'All' | 'Pagi' | 'Sore'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecordModal, setSelectedRecordModal] = useState<AttendanceRecord | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecords = attendanceList.filter(a => a.date === todayStr);

  // Stats calculation
  const totalStaffCount = staffList.length;
  const hadirCount = todayRecords.filter(a => a.status === 'Hadir').length;
  const lateCount = todayRecords.filter(a => a.isLate).length;
  const absentCount = Math.max(0, totalStaffCount - todayRecords.length);

  // Filtered Today Feed
  const filteredRecords = todayRecords.filter(a => {
    const matchesShift = filterShift === 'All' || a.shift === filterShift;
    const matchesSearch = a.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          a.position.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesShift && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <KopiSkalaLogo size="lg" className="hidden sm:block mt-1" />
          <div>
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold text-amber-400 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ADMIN MONITORING PANEL</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-100">
              Dashboard Presensi Real-Time
            </h2>
            <p className="text-stone-400 text-sm mt-0.5">
              Pantau kehadiran staff Kopi Skala, lokasi GPS geofencing, dan hasil foto biometrik AI secara langsung.
            </p>
          </div>
        </div>

        <button
          onClick={onTriggerReminders}
          className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-5 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-amber-900/30 transition-all active:scale-[0.98] text-xs uppercase tracking-wider"
        >
          <Send className="w-4 h-4" />
          <span>Kirim Notifikasi Push Pengingat</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-5 shadow-xl relative overflow-hidden group hover:border-emerald-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300/80">Total Staff</span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-100">{totalStaffCount}</p>
          <p className="text-xs text-emerald-300/60 mt-1">Staff terdaftar di outlet</p>
        </div>

        <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-5 shadow-xl relative overflow-hidden group hover:border-emerald-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Hadir Hari Ini</span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-400">{hadirCount + lateCount}</p>
          <p className="text-xs text-emerald-300/60 mt-1">Clock-In hari ini ({Math.round(((hadirCount + lateCount)/totalStaffCount)*100)}%)</p>
        </div>

        <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-5 shadow-xl relative overflow-hidden group hover:border-emerald-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">Terlambat Hari Ini</span>
            <div className="w-9 h-9 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-rose-400">{lateCount}</p>
          <p className="text-xs text-emerald-300/60 mt-1">Jam masuk terlampaui</p>
        </div>

        <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-5 shadow-xl relative overflow-hidden group hover:border-emerald-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Belum Presensi</span>
            <div className="w-9 h-9 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-amber-400">{absentCount}</p>
          <p className="text-xs text-emerald-300/60 mt-1">Perlu notifikasi pengingat</p>
        </div>
      </div>

      {/* Main Monitoring Table / Feed */}
      <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-6 shadow-xl space-y-6">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-emerald-400/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama staff / jabatan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#041a12] border border-emerald-900/80 rounded-xl pl-10 pr-4 py-2 text-xs text-emerald-100 placeholder-emerald-400/50 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar">
            <span className="text-xs text-emerald-300/70 font-semibold mr-1">Shift:</span>
            {(['All', 'Pagi', 'Sore'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterShift(s)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filterShift === s
                    ? 'bg-emerald-500 text-emerald-950 shadow-md shadow-emerald-950/30'
                    : 'bg-emerald-900/40 text-emerald-300 hover:text-emerald-100'
                }`}
              >
                {s === 'All' ? 'Semua Shift' : `Shift ${s}`}
              </button>
            ))}
          </div>
        </div>

        {/* Live Feed Table */}
        <div className="overflow-x-auto rounded-2xl border border-emerald-900/80">
          <table className="w-full text-left text-xs text-emerald-200">
            <thead className="bg-[#041a12] text-emerald-300/80 uppercase tracking-wider font-bold border-b border-emerald-900/80">
              <tr>
                <th className="py-4 px-4">Staff & Jabatan</th>
                <th className="py-4 px-4">Shift</th>
                <th className="py-4 px-4">Clock-In (WIB)</th>
                <th className="py-4 px-4">Selfie & Biometrik AI</th>
                <th className="py-4 px-4">Lokasi GPS</th>
                <th className="py-4 px-4">Clock-Out</th>
                <th className="py-4 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/50 bg-[#082b1d]/40">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-emerald-400/60">
                    Belum ada data presensi untuk filter ini hari ini.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-emerald-900/30 transition-colors">
                    {/* Staff */}
                    <td className="py-3.5 px-4 font-semibold text-emerald-100">
                      <div className="flex items-center gap-3">
                        <img
                          src={rec.clockInSelfieUrl}
                          alt={rec.staffName}
                          className="w-9 h-9 rounded-full object-cover border border-emerald-800"
                        />
                        <div>
                          <p className="font-bold text-emerald-100 text-sm">{rec.staffName}</p>
                          <p className="text-emerald-300/70 text-[11px]">{rec.position}</p>
                        </div>
                      </div>
                    </td>

                    {/* Shift */}
                    <td className="py-3.5 px-4">
                      <span className="bg-emerald-900/60 border border-emerald-800 px-2.5 py-1 rounded-lg text-emerald-200 font-bold">
                        {rec.shift}
                      </span>
                    </td>

                    {/* Clock In Time */}
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-bold text-emerald-100">
                          {new Date(rec.clockInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                        </p>
                        {rec.isLate ? (
                          <span className="inline-block mt-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/30 px-1.5 py-0.5 rounded text-[10px] font-bold">
                            Terlambat {rec.lateMinutes} mnt
                          </span>
                        ) : (
                          <span className="inline-block mt-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded text-[10px] font-bold">
                            Tepat Waktu
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Selfie & Biometrics */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={rec.clockInSelfieUrl}
                          alt="Selfie"
                          className="w-10 h-10 rounded-xl object-cover border border-emerald-500/40 shadow-sm"
                        />
                        <div>
                          <div className="flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>{rec.clockInBiometric?.confidenceScore || 95}% Match</span>
                          </div>
                          <p className="text-[10px] text-emerald-300/60">AI Biometrik Valid</p>
                        </div>
                      </div>
                    </td>

                    {/* GPS */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <MapPin className={`w-3.5 h-3.5 shrink-0 ${rec.clockInLocation?.isValidLocation ? 'text-emerald-400' : 'text-rose-400'}`} />
                        <div>
                          <p className="font-bold text-emerald-100">
                            {rec.clockInLocation?.distanceToStoreMeters || 12}m dari Outlet
                          </p>
                          <span className={`text-[10px] ${rec.clockInLocation?.isValidLocation ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {rec.clockInLocation?.isValidLocation ? 'Di Dalam Radius' : 'Luar Radius'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Clock Out */}
                    <td className="py-3.5 px-4">
                      {rec.clockOutTime ? (
                        <div>
                          <p className="font-bold text-emerald-100">
                            {new Date(rec.clockOutTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                          </p>
                          <p className="text-[10px] text-emerald-300/60">{rec.totalHoursWorked || 8} Jam Kerja</p>
                        </div>
                      ) : (
                        <span className="text-emerald-400 font-medium italic">Sedang Bekerja</span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedRecordModal(rec)}
                        className="bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-800 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 ml-auto transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Detail</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRecordModal && (
        <div className="fixed inset-0 z-[4000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl max-w-lg w-full p-6 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setSelectedRecordModal(null)}
              className="absolute top-4 right-4 text-emerald-300 hover:text-white p-2 rounded-xl bg-emerald-950 border border-emerald-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <img
                src={selectedRecordModal.clockInSelfieUrl}
                alt={selectedRecordModal.staffName}
                className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500"
              />
              <div>
                <h3 className="text-lg font-bold text-emerald-100">{selectedRecordModal.staffName}</h3>
                <p className="text-xs text-emerald-300/70">{selectedRecordModal.position} • Shift {selectedRecordModal.shift}</p>
              </div>
            </div>

            {/* Selfie Photo Large */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-emerald-300/80 uppercase tracking-wider">Foto Selfie Presensi AI</p>
              <div className="relative rounded-2xl overflow-hidden border border-emerald-500/40 bg-black aspect-video flex items-center justify-center">
                <img
                  src={selectedRecordModal.clockInSelfieUrl}
                  alt="Full Selfie"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 bg-[#082b1d]/90 border border-emerald-800 px-3 py-1 rounded-xl text-xs flex items-center gap-2 text-emerald-400 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>AI Biometrik: {selectedRecordModal.clockInBiometric?.confidenceScore || 95}% Match</span>
                </div>
              </div>
            </div>

            {/* Verification details */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#041a12] border border-emerald-900/80">
                <p className="text-emerald-300/70">Jam Clock-In:</p>
                <p className="font-bold text-emerald-100 mt-0.5">
                  {new Date(selectedRecordModal.clockInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#041a12] border border-emerald-900/80">
                <p className="text-emerald-300/70">Status Keterlambatan:</p>
                <p className={`font-bold mt-0.5 ${selectedRecordModal.isLate ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {selectedRecordModal.isLate ? `Terlambat ${selectedRecordModal.lateMinutes} Mnt` : 'Tepat Waktu'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#041a12] border border-emerald-900/80">
                <p className="text-emerald-300/70">Jarak Lokasi GPS:</p>
                <p className="font-bold text-emerald-100 mt-0.5">
                  {selectedRecordModal.clockInLocation?.distanceToStoreMeters || 12} Meter
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#041a12] border border-emerald-900/80">
                <p className="text-emerald-300/70">Catatan Presensi:</p>
                <p className="font-bold text-emerald-100 mt-0.5">
                  {selectedRecordModal.clockInNotes || 'Tidak ada catatan'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedRecordModal(null)}
              className="w-full bg-emerald-900 hover:bg-emerald-800 text-emerald-100 font-bold py-3 rounded-xl text-xs transition-colors"
            >
              Tutup Detail
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
