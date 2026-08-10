import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PresensiStaffView } from './components/PresensiStaffView';
import { DashboardAdminView } from './components/DashboardAdminView';
import { RekapSpreadsheetView } from './components/RekapSpreadsheetView';
import { PayrollView } from './components/PayrollView';
import { StaffManagementView } from './components/StaffManagementView';
import { SettingsView } from './components/SettingsView';
import { AdminPinModal } from './components/AdminPinModal';
import { Staff, AttendanceRecord, StoreSettings, NotificationItem } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('presensi');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [targetTabName, setTargetTabName] = useState<string>('Dashboard Admin');
  const [pendingTab, setPendingTab] = useState<string | null>(null);

  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({
    storeName: 'Kopi Skala - Outlet Utama',
    address: 'Jl. Senopati No. 45, Jakarta Selatan',
    lat: -6.2297,
    lng: 106.8083,
    maxRadiusMeters: 150,
    shiftPagiStart: '07:00',
    shiftPagiEnd: '15:00',
    shiftSoreStart: '15:00',
    shiftSoreEnd: '23:00',
    latePenaltyPerMinute: 1000,
    overtimeRatePerHour: 30000,
    autoNotificationEnabled: true,
    payrollWebhookUrl: 'https://api.payroll-provider.id/v1/disburse-salary',
    adminPin: '1234'
  });

  const getTabLabel = (tabId: string) => {
    switch (tabId) {
      case 'dashboard': return 'Dashboard Admin';
      case 'rekap': return 'Rekap & Spreadsheet';
      case 'payroll': return 'Pengelolaan Gaji';
      case 'staff': return 'Kelola Staff';
      case 'settings': return 'Pengaturan Outlet';
      default: return 'Area Admin';
    }
  };

  const handleTabChange = (tabId: string) => {
    if (tabId === 'presensi') {
      setActiveTab('presensi');
      return;
    }

    if (isAdminAuthenticated) {
      setActiveTab(tabId);
    } else {
      setPendingTab(tabId);
      setTargetTabName(getTabLabel(tabId));
      setShowAdminModal(true);
    }
  };

  // Load Data Function
  const loadAppData = async () => {
    try {
      const [resStaff, resAtt, resSet, resNotif] = await Promise.all([
        fetch('/api/staff'),
        fetch('/api/attendance'),
        fetch('/api/settings'),
        fetch('/api/notifications')
      ]);

      if (resStaff.ok) setStaffList(await resStaff.json());
      if (resAtt.ok) setAttendanceList(await resAtt.json());
      if (resSet.ok) setSettings(await resSet.json());
      if (resNotif.ok) setNotifications(await resNotif.json());
    } catch (err) {
      console.error('Error fetching app data:', err);
    }
  };

  useEffect(() => {
    loadAppData();

    // Auto-polling for real-time dashboard updates every 8 seconds
    const interval = setInterval(() => {
      loadAppData();
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  // Request Browser Web Push Notification Permission on start
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Mark notifications read
  const handleMarkNotificationsRead = async () => {
    try {
      await fetch('/api/notifications/mark-read', { method: 'POST' });
      loadAppData();
    } catch (err) {
      console.error('Error marking notifications read:', err);
    }
  };

  // Trigger push reminder notifications to staff
  const handleTriggerReminders = async () => {
    try {
      const res = await fetch('/api/notifications/trigger-reminders', { method: 'POST' });
      const data = await res.json();
      
      // Trigger Web Push Notification banner if browser permits
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Pengingat Presensi Kopi Skala', {
          body: `Pengingat otomatis dikirim ke ${data.remindedCount} staf yang belum presensi!`,
          icon: '/favicon.ico'
        });
      }

      loadAppData();
    } catch (err) {
      console.error('Error triggering reminders:', err);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todayAttendance = attendanceList.filter(a => a.date === todayStr);

  return (
    <div className="min-h-screen bg-[#062016] text-emerald-50 flex flex-col font-sans selection:bg-emerald-500 selection:text-emerald-950">
      {/* Persistent Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        notifications={notifications}
        onMarkNotificationsRead={handleMarkNotificationsRead}
        onTriggerReminders={handleTriggerReminders}
        isAdminAuthenticated={isAdminAuthenticated}
        onAdminLoginClick={() => {
          setPendingTab('dashboard');
          setTargetTabName('Dashboard Admin');
          setShowAdminModal(true);
        }}
        onAdminLogoutClick={() => {
          setIsAdminAuthenticated(false);
          setActiveTab('presensi');
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {activeTab === 'presensi' && (
          <PresensiStaffView
            staffList={staffList}
            settings={settings}
            todayAttendance={todayAttendance}
            onClockInSuccess={loadAppData}
            onClockOutSuccess={loadAppData}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardAdminView
            staffList={staffList}
            attendanceList={attendanceList}
            settings={settings}
            onTriggerReminders={handleTriggerReminders}
          />
        )}

        {activeTab === 'rekap' && (
          <RekapSpreadsheetView
            staffList={staffList}
            attendanceList={attendanceList}
            settings={settings}
          />
        )}

        {activeTab === 'payroll' && (
          <PayrollView
            staffList={staffList}
            settings={settings}
          />
        )}

        {activeTab === 'staff' && (
          <StaffManagementView
            staffList={staffList}
            onStaffSaved={loadAppData}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onSettingsSaved={loadAppData}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-emerald-900/60 bg-[#041710] py-6 text-center text-xs text-emerald-400/60">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} Kopi Skala Staff Attendance System. Powered by Gemini AI Biometrics & Geofencing GPS.</p>
          <div className="flex items-center gap-3 text-emerald-300">
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
              CLOUD SYNC INSTAN
            </span>
            <span>v2.5 Full-Stack</span>
          </div>
        </div>
      </footer>

      {/* Admin Security PIN Modal */}
      <AdminPinModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        onSuccess={() => {
          setIsAdminAuthenticated(true);
          setShowAdminModal(false);
          if (pendingTab) {
            setActiveTab(pendingTab);
            setPendingTab(null);
          }
        }}
        settings={settings}
        targetTabName={targetTabName}
      />
    </div>
  );
}
