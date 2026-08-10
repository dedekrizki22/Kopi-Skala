import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  UserCheck, 
  LayoutDashboard, 
  FileSpreadsheet, 
  Banknote, 
  Users, 
  Settings, 
  Bell, 
  CheckCheck,
  Send,
  AlertCircle,
  Lock,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { NotificationItem } from '../types';
import { KopiSkalaLogo } from './KopiSkalaLogo';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  notifications: NotificationItem[];
  onMarkNotificationsRead: () => void;
  onTriggerReminders: () => void;
  isAdminAuthenticated: boolean;
  onAdminLoginClick: () => void;
  onAdminLogoutClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  notifications,
  onMarkNotificationsRead,
  onTriggerReminders,
  isAdminAuthenticated,
  onAdminLoginClick,
  onAdminLogoutClick
}) => {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDateStr(now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const tabs = [
    { id: 'presensi', label: 'Presensi Staff', icon: UserCheck },
    { id: 'dashboard', label: 'Dashboard Admin', icon: LayoutDashboard },
    { id: 'rekap', label: 'Rekap & Spreadsheet', icon: FileSpreadsheet },
    { id: 'payroll', label: 'Pengelolaan Gaji', icon: Banknote },
    { id: 'staff', label: 'Kelola Staff', icon: Users },
    { id: 'settings', label: 'Pengaturan Outlet', icon: Settings },
  ];

  return (
    <header className="bg-[#082b1d] border-b border-emerald-900/80 sticky top-0 z-[2000] shadow-xl">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <KopiSkalaLogo size="md" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-emerald-100 uppercase">
                Kopi <span className="text-emerald-400 font-extrabold">Skala</span>
              </h1>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                PRESENSI STAFF
              </span>
            </div>
            <p className="text-xs text-emerald-300/70">Sistem Presensi GPS & Biometrik Wajah AI Real-Time</p>
          </div>
        </div>

        {/* Real-time Clock, Admin Status & Notification Badge */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden md:flex items-center gap-2 bg-emerald-900/50 px-3.5 py-1.5 rounded-xl border border-emerald-800/80 text-xs">
            <Clock className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="font-semibold text-emerald-100">{timeStr} WIB</span>
            <span className="text-emerald-700">|</span>
            <span className="text-emerald-300/80">{dateStr}</span>
          </div>

          {/* Admin Mode Lock/Unlock Status */}
          {isAdminAuthenticated ? (
            <div className="flex items-center gap-2 bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Mode Admin</span>
              <button
                onClick={onAdminLogoutClick}
                title="Kunci / Keluar Mode Admin"
                className="ml-1 text-emerald-300 hover:text-white p-1 hover:bg-emerald-800/80 rounded-lg transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onAdminLoginClick}
              className="flex items-center gap-1.5 bg-emerald-900/60 hover:bg-emerald-800/80 text-emerald-200 border border-emerald-800 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95"
              title="Akses Fitur & Rekap Admin"
            >
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Masuk Admin</span>
            </button>
          )}

          {/* Push Notification Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              className="relative p-2.5 rounded-xl bg-emerald-900/50 hover:bg-emerald-800/70 border border-emerald-800 text-emerald-200 hover:text-white transition-colors"
              title="Notifikasi & Pengingat Presensi"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-500 text-emerald-950 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow-lg shadow-emerald-900/50">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Menu */}
            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0a3323] border border-emerald-800 rounded-2xl shadow-2xl z-[3000] p-4 text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-800/80">
                  <div className="flex items-center gap-2 font-bold text-emerald-100">
                    <Bell className="w-4 h-4 text-emerald-400" />
                    <span>Notifikasi & Pengingat ({notifications.length})</span>
                  </div>
                  <button
                    onClick={onMarkNotificationsRead}
                    className="text-emerald-300/70 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Tandai Dibaca</span>
                  </button>
                </div>

                {/* Send Auto Reminder Button */}
                <div className="my-3">
                  <button
                    onClick={() => {
                      onTriggerReminders();
                      setShowNotifDropdown(false);
                    }}
                    className="w-full bg-emerald-600/30 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim Pengingat Push Otomatis ke Staff</span>
                  </button>
                </div>

                {/* Notifications List */}
                <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
                  {notifications.length === 0 ? (
                    <p className="text-emerald-400/60 text-center py-6">Tidak ada notifikasi saat ini.</p>
                  ) : (
                    notifications.slice(0, 6).map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3 rounded-xl border transition-all ${
                          !notif.read
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-100'
                            : 'bg-emerald-950/60 border-emerald-900/80 text-emerald-300/70'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {notif.type === 'late' ? (
                            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          ) : (
                            <Bell className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center justify-between font-bold text-emerald-100 mb-0.5">
                              <span>{notif.title}</span>
                              <span className="text-[10px] text-emerald-400/60 font-normal">
                                {new Date(notif.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-[11px] leading-relaxed">{notif.message}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-emerald-900/60">
        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isAdminOnlyTab = tab.id !== 'presensi';
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-emerald-950 shadow-md shadow-emerald-950/40 font-bold'
                    : 'text-emerald-200/70 hover:text-emerald-100 hover:bg-emerald-900/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-950' : 'text-emerald-300/70'}`} />
                <span>{tab.label}</span>
                {isAdminOnlyTab && !isAdminAuthenticated && (
                  <Lock className="w-3 h-3 text-emerald-400/80 ml-0.5" title="Akses Terkunci Admin" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
