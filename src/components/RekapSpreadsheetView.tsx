import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  FileText, 
  Calendar, 
  Filter, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Sparkles,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Staff, AttendanceRecord, StoreSettings } from '../types';
import { googleSignIn, getAccessToken } from '../lib/googleAuth';

interface RekapSpreadsheetViewProps {
  staffList: Staff[];
  attendanceList: AttendanceRecord[];
  settings: StoreSettings;
}

export const RekapSpreadsheetView: React.FC<RekapSpreadsheetViewProps> = ({
  staffList,
  attendanceList,
  settings
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-08'); // YYYY-MM
  const [selectedDate, setSelectedDate] = useState<string>(''); // YYYY-MM-DD
  const [searchTerm, setSearchTerm] = useState('');
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [syncResult, setSyncResult] = useState<{ success: boolean; message: string; url?: string } | null>(null);

  // Handle Date Change
  const handleDateChange = (dateVal: string) => {
    setSelectedDate(dateVal);
    if (dateVal) {
      setSelectedMonth(dateVal.slice(0, 7));
    }
  };

  // Sync to Google Sheets
  const handleSyncGoogleSheets = async () => {
    setIsSyncingSheets(true);
    setSyncResult(null);
    try {
      let token = getAccessToken();
      if (!token) {
        const authRes = await googleSignIn();
        if (!authRes?.accessToken) {
          throw new Error('Diperlukan izin Google OAuth untuk menyinkronkan data ke Google Sheets.');
        }
        token = authRes.accessToken;
      }

      const res = await fetch('/api/sync-google-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessToken: token,
          spreadsheetId: '1q_D84h6rObBRUTfLQ9f4gzPNAslffuoks5tmMs2RbDA',
          sheetTitle: selectedDate ? `Absensi_${selectedDate}` : `Rekap_${selectedMonth}`,
          filterOptions: {
            nameQuery: searchTerm,
            date: selectedDate,
            month: selectedMonth
          }
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menyinkronkan data.');
      }

      setSyncResult({
        success: true,
        message: data.message,
        url: data.spreadsheetUrl
      });
    } catch (err: any) {
      console.error('Google Sheets Sync Error:', err);
      setSyncResult({
        success: false,
        message: err.message || 'Terjadi kesalahan saat menyinkronkan ke Google Sheets.'
      });
    } finally {
      setIsSyncingSheets(false);
    }
  };

  // Filter attendance by selected month YYYY-MM or specific date YYYY-MM-DD
  const filteredAttendanceRecords = attendanceList.filter(a => {
    if (selectedDate) {
      return a.date === selectedDate;
    }
    return a.date.startsWith(selectedMonth);
  });

  const monthRecords = attendanceList.filter(a => a.date.startsWith(selectedMonth));

  // Get total days in month
  const [yearStr, monthStr] = selectedMonth.split('-');
  const yearNum = parseInt(yearStr || '2026', 10);
  const monthNum = parseInt(monthStr || '08', 10);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Map staff to monthly/date stats
  const staffSummaries = staffList
    .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.position.toLowerCase().includes(searchTerm.toLowerCase()))
    .map(s => {
      const staffAtt = monthRecords.filter(a => a.staffId === s.id);
      
      let hadirCount = 0;
      let lateCount = 0;
      let totalLateMinutes = 0;
      let totalHours = 0;

      // Daily map: dayNumber -> AttendanceRecord
      const dailyMap: Record<number, AttendanceRecord> = {};

      staffAtt.forEach(a => {
        const dayNum = parseInt(a.date.split('-')[2], 10);
        dailyMap[dayNum] = a;

        if (a.status === 'Hadir' || a.status === 'Terlambat') {
          hadirCount++;
        }
        if (a.isLate) {
          lateCount++;
          totalLateMinutes += a.lateMinutes;
        }
        totalHours += a.totalHoursWorked || 8;
      });

      return {
        staff: s,
        hadirCount,
        lateCount,
        totalLateMinutes,
        totalHours: Math.round(totalHours * 10) / 10,
        attendanceRate: Math.round((hadirCount / Math.min(daysInMonth, 26)) * 100),
        dailyMap
      };
    });

  // Export Excel (.xlsx)
  const handleExportExcel = () => {
    const workbook = XLSX.utils.book_new();

    // Sheet 1: Rekap Matrix Spreadsheet
    const matrixData: any[] = [];
    
    // Header Row
    const headerRow = ['ID Staff', 'Nama Staff', 'Jabatan', 'Total Hadir', 'Total Terlambat', 'Total Menit Telat', 'Total Jam Kerja'];
    daysArray.forEach(d => headerRow.push(`Tgl ${d}`));
    matrixData.push(headerRow);

    // Data Rows
    staffSummaries.forEach(item => {
      const row = [
        item.staff.id,
        item.staff.name,
        item.staff.position,
        item.hadirCount,
        item.lateCount,
        item.totalLateMinutes,
        item.totalHours
      ];

      daysArray.forEach(d => {
        const rec = item.dailyMap[d];
        if (rec) {
          row.push(rec.isLate ? `Telat (${rec.lateMinutes}m)` : 'Hadir');
        } else {
          row.push('-');
        }
      });

      matrixData.push(row);
    });

    const worksheetMatrix = XLSX.utils.aoa_to_sheet(matrixData);
    XLSX.utils.book_append_sheet(workbook, worksheetMatrix, 'Rekap Bulanan');

    // Sheet 2: Detail Transaksi Log Presensi
    const detailHeader = ['ID Presensi', 'Tanggal', 'Nama Staff', 'Jabatan', 'Shift', 'Clock In', 'Clock Out', 'Status', 'Menit Telat', 'Jarak GPS (m)', 'Catatan'];
    const detailRows = monthRecords.map(r => [
      r.id,
      r.date,
      r.staffName,
      r.position,
      r.shift,
      new Date(r.clockInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      r.clockOutTime ? new Date(r.clockOutTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-',
      r.status,
      r.lateMinutes,
      r.clockInLocation?.distanceToStoreMeters || 0,
      r.clockInNotes || '-'
    ]);

    const worksheetDetail = XLSX.utils.aoa_to_sheet([detailHeader, ...detailRows]);
    XLSX.utils.book_append_sheet(workbook, worksheetDetail, 'Log Presensi Detail');

    // Save File
    XLSX.writeFile(workbook, `Rekap_Presensi_Kopi_Skala_${selectedMonth}.xlsx`);
  };

  // Export PDF Report
  const handleExportPDF = () => {
    const doc = new jsPDF('landscape');

    // Header Kopi Skala
    doc.setFontSize(18);
    doc.setTextColor(217, 119, 6); // Amber color
    doc.text('KOPI SKALA - LAPORAN REKAPITULASI PRESENSI STAFF', 14, 15);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Periode Bulan: ${selectedMonth} | Outlet: ${settings.storeName}`, 14, 22);
    doc.text(`Dicetak Pada: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`, 14, 27);

    // Table Data
    const tableHeaders = [['Nama Staff', 'Jabatan', 'Total Hadir', 'Terlambat', 'Total Menit Telat', 'Total Jam Kerja', 'Tingkat Kehadiran']];
    const tableBody = staffSummaries.map(item => [
      item.staff.name,
      item.staff.position,
      `${item.hadirCount} Hari`,
      `${item.lateCount} Kali`,
      `${item.totalLateMinutes} Menit`,
      `${item.totalHours} Jam`,
      `${Math.min(100, item.attendanceRate)}%`
    ]);

    autoTable(doc, {
      startY: 32,
      head: tableHeaders,
      body: tableBody,
      theme: 'grid',
      headStyles: { fillColor: [217, 119, 6], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 3 }
    });

    // Save File
    doc.save(`Laporan_Presensi_Kopi_Skala_${selectedMonth}.pdf`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold text-amber-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>FORMAT SPREADSHEET REKAP BULANAN</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-100">
            Rekapitulasi Kehadiran Staff
          </h2>
          <p className="text-stone-400 text-sm mt-0.5">
            Tampilan grid spreadsheet bulanan dan fitur ekspor langsung ke Excel (.xlsx) & PDF.
          </p>
        </div>

        {/* Month & Specific Date Selector & Export Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://docs.google.com/spreadsheets/d/1q_D84h6rObBRUTfLQ9f4gzPNAslffuoks5tmMs2RbDA/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 border border-emerald-800 px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all shadow-md"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Sheet Absensi</span>
          </a>

          <a
            href="https://docs.google.com/spreadsheets/d/1daSpgE2MziPsb2BpQEl8ijOQS8LrA5itxHtSo39tsRw/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 border border-emerald-800 px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all shadow-md"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Sheet Gaji</span>
          </a>

          {/* Month Selector */}
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setSelectedDate('');
              }}
              className="bg-stone-900 border border-stone-800 text-stone-200 rounded-xl pl-8 pr-2.5 py-2 text-xs font-bold focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Specific Date Filter */}
          <div className="relative flex items-center gap-1">
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-amber-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="bg-stone-900 border border-amber-500/50 text-amber-300 rounded-xl pl-8 pr-2.5 py-2 text-xs font-bold focus:outline-none focus:border-amber-400"
              />
            </div>
            {selectedDate && (
              <button
                onClick={() => setSelectedDate('')}
                className="bg-stone-800 hover:bg-stone-700 text-stone-300 px-2.5 py-2 rounded-xl text-xs font-bold transition-all"
                title="Reset Tanggal, Tampilkan 1 Bulan Full"
              >
                Tampilkan Full Bulan
              </button>
            )}
          </div>

          <button
            onClick={handleSyncGoogleSheets}
            disabled={isSyncingSheets}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 text-xs shadow-lg shadow-emerald-900/40 transition-all active:scale-[0.98]"
            title="Sinkronkan data hasil filter ini langsung ke Google Sheet Anda"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncingSheets ? 'animate-spin' : ''}`} />
            <span>{isSyncingSheets ? 'Menyinkronkan...' : 'Sync ke Google Sheet'}</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 text-xs shadow-md transition-all active:scale-[0.98]"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Excel (.xlsx)</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-700 font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 text-xs shadow-md transition-all active:scale-[0.98]"
          >
            <FileText className="w-4 h-4 text-rose-400" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Sync Status Banner */}
      {syncResult && (
        <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-medium ${
          syncResult.success 
            ? 'bg-emerald-950/80 border-emerald-800 text-emerald-200' 
            : 'bg-rose-950/80 border-rose-800 text-rose-200'
        }`}>
          <div className="flex items-center gap-2">
            {syncResult.success ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <span>{syncResult.message}</span>
          </div>

          {syncResult.url && (
            <a
              href={syncResult.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-800 hover:bg-emerald-700 text-white font-bold px-3.5 py-1.5 rounded-xl inline-flex items-center gap-1.5 transition-all shrink-0"
            >
              <span>Buka Sheet Terbaru</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {/* Spreadsheet Search Filter */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari staff dalam spreadsheet..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 rounded-xl pl-10 pr-4 py-2 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="text-xs text-stone-400 font-semibold">
            {selectedDate ? (
              <span>Filter Tanggal Spesifik: <strong className="text-amber-400">{selectedDate}</strong> ({filteredAttendanceRecords.length} catatan)</span>
            ) : (
              <span>Periode Full Bulan: <strong className="text-amber-400">{selectedMonth}</strong> ({staffSummaries.length} Staff)</span>
            )}
          </div>
        </div>

        {/* Interactive Spreadsheet Grid */}
        <div className="overflow-x-auto rounded-2xl border border-stone-800 max-h-[480px] overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-stone-950 text-stone-400 font-bold uppercase tracking-wider border-b border-stone-800 z-10">
              <tr>
                <th className="py-3 px-3 bg-stone-950 sticky left-0 z-20 border-r border-stone-800 min-w-[160px]">
                  Nama Staff
                </th>
                <th className="py-3 px-3 min-w-[120px]">Jabatan</th>
                <th className="py-3 px-3 text-center min-w-[80px]">Hadir</th>
                <th className="py-3 px-3 text-center min-w-[80px]">Telat</th>
                <th className="py-3 px-3 text-center min-w-[90px]">Total Menit</th>
                <th className="py-3 px-3 text-center min-w-[80px]">Jam Kerja</th>

                {/* Days Headers 1 - 31 */}
                {daysArray.map(d => {
                  const currentDayFormatted = `${selectedMonth}-${String(d).padStart(2, '0')}`;
                  const isSelectedDay = selectedDate === currentDayFormatted;
                  return (
                    <th 
                      key={d} 
                      onClick={() => handleDateChange(currentDayFormatted)}
                      className={`py-3 px-2 text-center min-w-[42px] border-l border-stone-800/60 font-mono text-[10px] cursor-pointer transition-colors ${isSelectedDay ? 'bg-amber-500/20 text-amber-300 font-bold' : 'hover:bg-stone-800 text-stone-400'}`}
                      title={`Klik untuk memfilter tanggal ${currentDayFormatted}`}
                    >
                      {d}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 bg-stone-900/50">
              {staffSummaries.map((item) => (
                <tr key={item.staff.id} className="hover:bg-stone-800/40 transition-colors">
                  {/* Sticky Staff Name Column */}
                  <td className="py-2.5 px-3 font-bold text-stone-100 bg-stone-900 sticky left-0 z-10 border-r border-stone-800 truncate">
                    {item.staff.name}
                  </td>

                  {/* Position */}
                  <td className="py-2.5 px-3 text-stone-400">
                    {item.staff.position}
                  </td>

                  {/* Summary Stats */}
                  <td className="py-2.5 px-3 text-center font-bold text-emerald-400 bg-emerald-500/5">
                    {item.hadirCount}d
                  </td>

                  <td className={`py-2.5 px-3 text-center font-bold ${item.lateCount > 0 ? 'text-rose-400 bg-rose-500/5' : 'text-stone-500'}`}>
                    {item.lateCount}x
                  </td>

                  <td className="py-2.5 px-3 text-center text-stone-300 font-mono">
                    {item.totalLateMinutes}m
                  </td>

                  <td className="py-2.5 px-3 text-center font-bold text-amber-400 bg-amber-500/5">
                    {item.totalHours}h
                  </td>

                  {/* Daily Matrix Cells */}
                  {daysArray.map(d => {
                    const rec = item.dailyMap[d];
                    const currentDayFormatted = `${selectedMonth}-${String(d).padStart(2, '0')}`;
                    const isSelectedDay = selectedDate === currentDayFormatted;
                    return (
                      <td key={d} className={`py-2 px-1 text-center border-l border-stone-800/40 ${isSelectedDay ? 'bg-amber-500/10' : ''}`}>
                        {rec ? (
                          rec.isLate ? (
                            <span 
                              className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold whitespace-nowrap"
                              title={`Terlambat ${rec.lateMinutes} menit pada Shift ${rec.shift}`}
                            >
                              T ({rec.lateMinutes}m)
                            </span>
                          ) : (
                            <span 
                              className="inline-block w-6 h-6 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold leading-6"
                              title={`Hadir Tepat Waktu (Shift ${rec.shift})`}
                            >
                              H
                            </span>
                          )
                        ) : (
                          <span className="text-stone-700 font-mono">-</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-stone-400 border-t border-stone-800">
          <span className="font-bold text-stone-200">Keterangan Legend Grid Spreadsheet:</span>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold flex items-center justify-center text-[10px]">H</span>
            <span>Hadir Tepat Waktu</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold text-[10px]">T (15m)</span>
            <span>Terlambat (dengan jumlah menit di sampingnya)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-stone-600 font-mono font-bold">-</span>
            <span>Libur / Belum Presensi</span>
          </div>
        </div>
      </div>

      {/* Detailed Log Table with Explicit Late Minutes */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-stone-800 pb-4">
          <div>
            <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-amber-500" />
              <span>Detail Log Presensi {selectedDate ? `Tanggal ${selectedDate}` : `Bulan ${selectedMonth}`}</span>
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Rincian riwayat presensi beserta durasi menit keterlambatan.
            </p>
          </div>

          <span className="text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full">
            Total {filteredAttendanceRecords.length} Catatan
          </span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-stone-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-950 text-stone-400 font-bold uppercase border-b border-stone-800">
              <tr>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Nama Staff</th>
                <th className="py-3 px-4">Shift</th>
                <th className="py-3 px-4">Clock In</th>
                <th className="py-3 px-4">Clock Out</th>
                <th className="py-3 px-4">Status & Keterlambatan</th>
                <th className="py-3 px-4">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 bg-stone-900/40">
              {filteredAttendanceRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-500">
                    Tidak ada catatan presensi untuk filter {selectedDate || selectedMonth}
                  </td>
                </tr>
              ) : (
                filteredAttendanceRecords.map((a) => (
                  <tr key={a.id} className="hover:bg-stone-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-stone-300">
                      {a.date}
                    </td>
                    <td className="py-3 px-4 font-bold text-stone-100">
                      {a.staffName}
                      <span className="block text-[11px] text-stone-500 font-normal">{a.position}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-stone-800 text-stone-300 px-2 py-0.5 rounded font-bold text-[11px]">
                        Shift {a.shift}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-stone-300">
                      {new Date(a.clockInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 font-mono text-stone-400">
                      {a.clockOutTime ? new Date(a.clockOutTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {a.isLate ? (
                        <div className="inline-flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 px-3 py-1 rounded-full text-rose-400 font-bold">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Terlambat</span>
                          <span className="bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded font-extrabold ml-0.5">
                            +{a.lateMinutes} Mnt
                          </span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Hadir Tepat Waktu</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-stone-400 max-w-xs truncate">
                      {a.clockInNotes || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
