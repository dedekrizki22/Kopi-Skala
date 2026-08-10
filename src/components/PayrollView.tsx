import React, { useState, useEffect } from 'react';
import { 
  Banknote, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Calculator, 
  DollarSign, 
  FileText, 
  Layers, 
  Sparkles,
  ExternalLink,
  X,
  Clock,
  Edit3,
  Search,
  Check,
  ShieldCheck,
  MessageSquare,
  Share2,
  Printer,
  Copy,
  Phone,
  Building2,
  Download
} from 'lucide-react';
import jsPDF from 'jspdf';
import { Staff, PayrollRecord, StoreSettings } from '../types';

interface PayrollViewProps {
  staffList: Staff[];
  settings: StoreSettings;
}

export const PayrollView: React.FC<PayrollViewProps> = ({
  staffList,
  settings
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [webhookResult, setWebhookResult] = useState<any | null>(null);

  // Modals
  const [selectedLateModal, setSelectedLateModal] = useState<PayrollRecord | null>(null);
  const [selectedEditAdjModal, setSelectedEditAdjModal] = useState<PayrollRecord | null>(null);
  const [adjBasePay, setAdjBasePay] = useState<number>(0);
  const [adjPinjaman, setAdjPinjaman] = useState<number>(0);
  const [adjServiceCharge, setAdjServiceCharge] = useState<number>(150000);
  const [isSavingAdj, setIsSavingAdj] = useState(false);

  // Payslip Modal & WhatsApp State
  const [selectedPayslip, setSelectedPayslip] = useState<{
    payroll: PayrollRecord;
    phone: string;
  } | null>(null);
  const [copiedWA, setCopiedWA] = useState(false);

  // Search Filter
  const [searchQuery, setSearchQuery] = useState('');

  const handleOpenPayslip = (p: PayrollRecord) => {
    const staff = staffList.find(s => s.id === p.staffId);
    setSelectedPayslip({
      payroll: p,
      phone: staff?.phone || '08123456789'
    });
    setCopiedWA(false);
  };

  const generateWAMessage = (payroll: PayrollRecord, phoneNum: string) => {
    const [year, month] = selectedMonth.split('-');
    const dateObj = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    const monthFormatted = dateObj.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const totalPenerimaan = payroll.basePay + (payroll.serviceCharge || 0) + (payroll.bonusPay || 0);
    const totalPotongan = (payroll.pinjaman || 0) + payroll.lateDeduction;

    return `*SLIP GAJI KOPI SKALA*
===========================
*Nama Staff:* ${payroll.staffName}
*Jabatan:* ${payroll.position}
*Tgl Penggajian:* Tanggal ${payroll.paydayDate || 1}
*Periode Gaji:* ${monthFormatted}
*Total Presensi:* ${payroll.totalShiftsWorked} Shift (${payroll.totalHoursWorked.toFixed(1)} Jam)

*RINCIAN PENERIMAAN:*
• Gaji Pokok: Rp ${payroll.basePay.toLocaleString('id-ID')}
• Service Charge: Rp ${(payroll.serviceCharge || 0).toLocaleString('id-ID')}
${payroll.bonusPay > 0 ? `• Bonus: Rp ${payroll.bonusPay.toLocaleString('id-ID')}\n` : ''}*Subtotal Penerimaan:* Rp ${totalPenerimaan.toLocaleString('id-ID')}

*RINCIAN POTONGAN:*
• Pinjaman/Kasbon: Rp ${(payroll.pinjaman || 0).toLocaleString('id-ID')}
• Denda Keterlambatan: Rp ${payroll.lateDeduction.toLocaleString('id-ID')} (${payroll.totalLateMinutes} Mnt)
*Subtotal Potongan:* Rp ${totalPotongan.toLocaleString('id-ID')}

===========================
*TOTAL GAJI BERSIH (TAKE HOME PAY):*
*Rp ${payroll.netPayable.toLocaleString('id-ID')}*
===========================

_Catatan: Harap periksa rincian slip gaji ini. Silakan hubungi Manajemen Kopi Skala jika ada pertanyaan._
_Terima kasih atas dedikasi dan kerja keras Anda! ☕_`;
  };

  const handleSendWA = () => {
    if (!selectedPayslip) return;
    const msg = generateWAMessage(selectedPayslip.payroll, selectedPayslip.phone);
    let cleanPhone = selectedPayslip.phone.replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '62' + cleanPhone.slice(1);
    } else if (!cleanPhone.startsWith('62') && cleanPhone.length > 0) {
      cleanPhone = '62' + cleanPhone;
    }
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank');
  };

  const handleCopyWA = () => {
    if (!selectedPayslip) return;
    const msg = generateWAMessage(selectedPayslip.payroll, selectedPayslip.phone);
    navigator.clipboard.writeText(msg);
    setCopiedWA(true);
    setTimeout(() => setCopiedWA(false), 2500);
  };

  const handleDownloadPayslipPDF = () => {
    if (!selectedPayslip) return;
    const { payroll } = selectedPayslip;
    const doc = new jsPDF();

    // Header Title
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("KOPI SKALA", 105, 18, { align: "center" });

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("SLIP GAJI KARYAWAN", 105, 25, { align: "center" });

    const [year, month] = selectedMonth.split('-');
    const dateObj = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    const monthFormatted = dateObj.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

    doc.setFontSize(10);
    doc.text(`Periode: ${monthFormatted}`, 105, 31, { align: "center" });

    doc.line(14, 36, 196, 36);

    // Employee details
    doc.setFontSize(10);
    doc.text(`Nama Staff    : ${payroll.staffName}`, 14, 45);
    doc.text(`Jabatan         : ${payroll.position}`, 14, 52);
    doc.text(`Total Shift    : ${payroll.totalShiftsWorked} Shift (${payroll.totalHoursWorked.toFixed(1)} Jam)`, 120, 45);
    doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`, 120, 52);

    doc.line(14, 58, 196, 58);

    // Table Penerimaan & Potongan
    doc.setFont("helvetica", "bold");
    doc.text("PENERIMAAN", 14, 66);
    doc.text("POTONGAN", 120, 66);

    doc.setFont("helvetica", "normal");
    // Penerimaan
    doc.text(`Gaji Pokok: Rp ${payroll.basePay.toLocaleString('id-ID')}`, 14, 74);
    doc.text(`Service Charge: Rp ${(payroll.serviceCharge || 0).toLocaleString('id-ID')}`, 14, 81);
    let currYP = 88;
    if (payroll.bonusPay > 0) {
      doc.text(`Bonus: Rp ${payroll.bonusPay.toLocaleString('id-ID')}`, 14, currYP);
      currYP += 7;
    }

    // Potongan
    doc.text(`Pinjaman / Kasbon: Rp ${(payroll.pinjaman || 0).toLocaleString('id-ID')}`, 120, 74);
    doc.text(`Potongan Keterlambatan: Rp ${payroll.lateDeduction.toLocaleString('id-ID')}`, 120, 81);
    doc.setFontSize(8);
    doc.text(`(${payroll.totalLateMinutes} Menit Telat)`, 120, 86);

    doc.setFontSize(10);
    const totalPenerimaan = payroll.basePay + (payroll.serviceCharge || 0) + (payroll.bonusPay || 0);
    const totalPotongan = (payroll.pinjaman || 0) + payroll.lateDeduction;

    const summaryY = Math.max(currYP + 5, 98);
    doc.line(14, summaryY, 196, summaryY);

    doc.setFont("helvetica", "bold");
    doc.text(`Total Penerimaan: Rp ${totalPenerimaan.toLocaleString('id-ID')}`, 14, summaryY + 8);
    doc.text(`Total Potongan: Rp ${totalPotongan.toLocaleString('id-ID')}`, 120, summaryY + 8);

    doc.line(14, summaryY + 14, 196, summaryY + 14);

    // Take Home Pay Box
    doc.setFillColor(240, 248, 245);
    doc.rect(14, summaryY + 18, 182, 16, "F");
    doc.setFontSize(12);
    doc.text("TOTAL GAJI BERSIH (TAKE HOME PAY):", 20, summaryY + 28);
    doc.text(`Rp ${payroll.netPayable.toLocaleString('id-ID')}`, 186, summaryY + 28, { align: "right" });

    // Footer / Signature
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("Penerima,", 30, summaryY + 50);
    doc.text("Manajemen Kopi Skala,", 140, summaryY + 50);

    doc.text(`(${payroll.staffName})`, 30, summaryY + 70);
    doc.text("(                                        )", 140, summaryY + 70);

    doc.save(`Slip_Gaji_${payroll.staffName.replace(/\s+/g, '_')}_${selectedMonth}.pdf`);
  };

  const handleOpenEditModal = (p: PayrollRecord) => {
    setSelectedEditAdjModal(p);
    setAdjBasePay(p.basePay);
    setAdjPinjaman(p.pinjaman || 0);
    setAdjServiceCharge(p.serviceCharge || 150000);
  };

  // Fetch Payroll Data
  const fetchPayrollData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/payroll?month=${selectedMonth}`);
      const data = await res.json();
      setPayrolls(data);
    } catch (err) {
      console.error('Error fetching payroll:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayrollData();
  }, [selectedMonth]);

  // Handle Save Pinjaman, Base Pay & Service Charge Adjustment
  const handleSaveAdjustments = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEditAdjModal) return;

    setIsSavingAdj(true);
    try {
      const res = await fetch('/api/payroll/adjustments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId: selectedEditAdjModal.staffId,
          month: selectedMonth,
          basePay: adjBasePay,
          pinjaman: adjPinjaman,
          serviceCharge: adjServiceCharge
        })
      });

      if (res.ok) {
        setSelectedEditAdjModal(null);
        fetchPayrollData();
      }
    } catch (err) {
      console.error('Error saving payroll adjustments:', err);
    } finally {
      setIsSavingAdj(false);
    }
  };

  // Trigger Third-Party Payroll Webhook
  const handleTriggerPayrollWebhook = async () => {
    setIsTransferring(true);
    try {
      const res = await fetch('/api/payroll/trigger-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          month: selectedMonth,
          payrollData: payrolls
        })
      });

      const data = await res.json();
      setWebhookResult(data);
      fetchPayrollData();
    } catch (err) {
      console.error('Error triggering payroll API:', err);
    } finally {
      setIsTransferring(false);
    }
  };

  const totalDisbursement = payrolls.reduce((sum, p) => sum + p.netPayable, 0);
  const totalLatePenalty = payrolls.reduce((sum, p) => sum + p.lateDeduction, 0);
  const totalPinjaman = payrolls.reduce((sum, p) => sum + (p.pinjaman || 0), 0);
  const totalServiceCharge = payrolls.reduce((sum, p) => sum + (p.serviceCharge || 0), 0);

  const filteredPayrolls = payrolls.filter(p => 
    p.staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-bold text-emerald-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PENGELOLAAN GAJI & REKAP KETERLAMBATAN STAFF</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-emerald-100 uppercase tracking-tight">
            Sheet Pengelolaan Gaji & Potongan Staff
          </h2>
          <p className="text-emerald-300/70 text-sm mt-0.5">
            Rincian gaji pokok, service charge, kasbon/pinjaman, potongan keterlambatan, serta tanggal & waktu keterlambatan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://docs.google.com/spreadsheets/d/1daSpgE2MziPsb2BpQEl8ijOQS8LrA5itxHtSo39tsRw/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/80 px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all shadow-md"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Google Sheet Gaji</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>

          <a
            href="https://docs.google.com/spreadsheets/d/1q_D84h6rObBRUTfLQ9f4gzPNAslffuoks5tmMs2RbDA/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/80 px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all shadow-md"
          >
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Sheet Absensi (1-15 Ags)</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>

          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-[#041a12] border border-emerald-800 text-emerald-100 rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-emerald-500"
          />

          <button
            onClick={handleTriggerPayrollWebhook}
            disabled={isTransferring || payrolls.length === 0}
            className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-extrabold px-5 py-2.5 rounded-xl flex items-center gap-2 text-xs shadow-lg shadow-emerald-950/40 transition-all active:scale-[0.98]"
          >
            <Send className={`w-4 h-4 ${isTransferring ? 'animate-spin' : ''}`} />
            <span>Transfer Gaji Otomatis via API</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-5 shadow-xl space-y-1">
          <p className="text-[11px] font-bold text-emerald-300/70 uppercase tracking-wider">Total Anggaran Gaji Bersih</p>
          <p className="text-2xl font-black text-emerald-300">
            Rp {totalDisbursement.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-emerald-400/60">{payrolls.length} staf aktif terhitung</p>
        </div>

        <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-5 shadow-xl space-y-1">
          <p className="text-[11px] font-bold text-emerald-300/70 uppercase tracking-wider">Total Service Charge / Insentif</p>
          <p className="text-2xl font-black text-emerald-400">
            Rp {totalServiceCharge.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-emerald-400/60">Bagian insentif service kedai</p>
        </div>

        <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-5 shadow-xl space-y-1">
          <p className="text-[11px] font-bold text-emerald-300/70 uppercase tracking-wider">Total Pinjaman / Kasbon</p>
          <p className="text-2xl font-black text-amber-400">
            Rp {totalPinjaman.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-emerald-400/60">Potongan kasbon bulan ini</p>
        </div>

        <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-5 shadow-xl space-y-1">
          <p className="text-[11px] font-bold text-emerald-300/70 uppercase tracking-wider">Pemotongan Gaji Telat</p>
          <p className="text-2xl font-black text-rose-400">
            Rp {totalLatePenalty.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-emerald-400/60">
            Denda Rp {(settings.latePenaltyPer10Min || 5000).toLocaleString('id-ID')} / 10 mnt
          </p>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-[#082b1d] border border-emerald-900/80 rounded-3xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-emerald-100 text-sm flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-400" />
            <span>Rincian Sheet Pengelolaan Gaji ({selectedMonth})</span>
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-emerald-400/60 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Cari nama staff / jabatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#041a12] border border-emerald-900/80 rounded-xl pl-9 pr-4 py-2 text-xs text-emerald-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-emerald-900/80">
          <table className="w-full text-left text-xs text-emerald-100">
            <thead className="bg-[#041a12] text-emerald-300 uppercase font-bold border-b border-emerald-900/80">
              <tr>
                <th className="py-4 px-4 whitespace-nowrap">Nama Staff</th>
                <th className="py-4 px-4 whitespace-nowrap">Jabatan</th>
                <th className="py-4 px-4 text-center whitespace-nowrap text-amber-400">Tgl Gajian</th>
                <th className="py-4 px-4 text-center whitespace-nowrap">Total Shift</th>
                <th className="py-4 px-4 text-right whitespace-nowrap">Gaji Pokok</th>
                <th className="py-4 px-4 text-right whitespace-nowrap text-emerald-400">Service Fee</th>
                <th className="py-4 px-4 text-right whitespace-nowrap text-amber-400">Pinjaman / Kasbon</th>
                <th className="py-4 px-4 text-right whitespace-nowrap text-rose-400">Potongan Telat</th>
                <th className="py-4 px-4 text-center whitespace-nowrap">Rincian Telat</th>
                <th className="py-4 px-4 text-right whitespace-nowrap text-emerald-300 font-extrabold">Total Gaji Bersih</th>
                <th className="py-4 px-4 text-center whitespace-nowrap">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/60 bg-[#062016]/60">
              {filteredPayrolls.map((p) => {
                const lateCount = p.lateDetails?.length || 0;
                return (
                  <tr key={p.id} className="hover:bg-emerald-900/30 transition-colors font-medium">
                    <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">{p.staffName}</td>
                    <td className="py-3.5 px-4 text-emerald-300/70 whitespace-nowrap">{p.position}</td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                        Tgl {p.paydayDate || 1}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-400 whitespace-nowrap">{p.totalShiftsWorked} Shift</td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">Rp {p.basePay.toLocaleString('id-ID')}</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-emerald-400 whitespace-nowrap">+Rp {(p.serviceCharge || 0).toLocaleString('id-ID')}</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-amber-400 whitespace-nowrap">-Rp {(p.pinjaman || 0).toLocaleString('id-ID')}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-rose-400 whitespace-nowrap">-Rp {p.lateDeduction.toLocaleString('id-ID')}</td>
                    
                    {/* Rincian Telat Button */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {lateCount > 0 ? (
                        <button
                          onClick={() => setSelectedLateModal(p)}
                          className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 px-3 py-1.5 rounded-xl font-bold text-[11px] inline-flex items-center gap-1.5 transition-all"
                        >
                          <Clock className="w-3.5 h-3.5 text-rose-400" />
                          <span>Detail ({lateCount}x / {p.totalLateMinutes}m)</span>
                        </button>
                      ) : (
                        <span className="text-emerald-500/60 text-[11px] font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                          Tepat Waktu
                        </span>
                      )}
                    </td>

                    {/* Total Gaji Bersih */}
                    <td className="py-3.5 px-4 text-right font-black text-emerald-300 text-sm whitespace-nowrap">
                      Rp {p.netPayable.toLocaleString('id-ID')}
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenPayslip(p)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-xl text-[11px] inline-flex items-center gap-1.5 transition-all shadow-md shadow-emerald-950/40"
                          title="Lihat & Kirim Slip Gaji via WhatsApp"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Slip Gaji & WA</span>
                        </button>

                        <button
                          onClick={() => handleOpenEditModal(p)}
                          className="bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/80 px-2 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 transition-all"
                          title="Edit Gaji Pokok, Service Charge, & Kasbon"
                        >
                          <Edit3 className="w-3 h-3 text-emerald-400" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Rincian Tanggal & Waktu Keterlambatan Staff */}
      {selectedLateModal && (
        <div className="fixed inset-0 z-[4500] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#082b1d] border border-emerald-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setSelectedLateModal(null)}
              className="absolute top-4 right-4 text-emerald-300/70 hover:text-white p-2 rounded-xl bg-emerald-950 border border-emerald-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-emerald-900/80 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-400 flex items-center justify-center font-bold text-lg">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-emerald-100">
                  Rincian Keterlambatan Staff: {selectedLateModal.staffName}
                </h3>
                <p className="text-xs text-emerald-300/70">
                  {selectedLateModal.position} • Periode {selectedMonth}
                </p>
              </div>
            </div>

            {/* Summary badges */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#041a12] border border-emerald-900/80 text-center">
                <p className="text-emerald-400/70 text-[11px] font-bold uppercase">Frekuensi Telat</p>
                <p className="text-lg font-black text-rose-400 mt-0.5">{selectedLateModal.lateDetails?.length || 0} Kali</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#041a12] border border-emerald-900/80 text-center">
                <p className="text-emerald-400/70 text-[11px] font-bold uppercase">Total Menit Telat</p>
                <p className="text-lg font-black text-amber-400 mt-0.5">{selectedLateModal.totalLateMinutes} Menit</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#041a12] border border-emerald-900/80 text-center">
                <p className="text-emerald-400/70 text-[11px] font-bold uppercase">Total Denda Telat</p>
                <p className="text-lg font-black text-rose-400 mt-0.5">Rp {selectedLateModal.lateDeduction.toLocaleString('id-ID')}</p>
              </div>
            </div>

            {/* Table of Detailed Late Dates & Times */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-emerald-300/80 uppercase tracking-wider">
                Daftar Tanggal, Waktu Clock-In, & Denda
              </p>
              <div className="max-h-60 overflow-y-auto rounded-2xl border border-emerald-900/80 bg-[#041a12]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#020e0a] text-emerald-400 uppercase font-bold sticky top-0 border-b border-emerald-900/80">
                    <tr>
                      <th className="py-3 px-4">Tanggal</th>
                      <th className="py-3 px-4">Shift</th>
                      <th className="py-3 px-4">Waktu Clock-In</th>
                      <th className="py-3 px-4 text-center">Menit Telat</th>
                      <th className="py-3 px-4 text-right">Potongan Denda</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-900/50">
                    {selectedLateModal.lateDetails?.map((detail, idx) => (
                      <tr key={idx} className="hover:bg-emerald-900/20 font-medium">
                        <td className="py-3 px-4 font-bold text-emerald-100">
                          {new Date(detail.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="py-3 px-4 text-emerald-300/80">Shift {detail.shift}</td>
                        <td className="py-3 px-4 font-mono font-bold text-amber-300">
                          {new Date(detail.clockInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-rose-400">
                          {detail.lateMinutes} Menit
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-rose-400">
                          -Rp {detail.penaltyAmount.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <button
              onClick={() => setSelectedLateModal(null)}
              className="w-full bg-emerald-900 hover:bg-emerald-800 text-emerald-100 font-bold py-3.5 rounded-2xl text-xs transition-colors"
            >
              Tutup Rincian
            </button>
          </div>
        </div>
      )}

      {/* Modal 2: Edit Pinjaman / Kasbon & Service Fee */}
      {selectedEditAdjModal && (
        <div className="fixed inset-0 z-[4500] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#082b1d] border border-emerald-800 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setSelectedEditAdjModal(null)}
              className="absolute top-4 right-4 text-emerald-300/70 hover:text-white p-2 rounded-xl bg-emerald-950 border border-emerald-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <Edit3 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-emerald-100">
                  Edit Gaji Pokok, Service & Kasbon
                </h3>
                <p className="text-xs text-emerald-300/70">{selectedEditAdjModal.staffName} ({selectedEditAdjModal.position})</p>
              </div>
            </div>

            <form onSubmit={handleSaveAdjustments} className="space-y-4 text-xs">
              <div>
                <label className="block text-emerald-300/80 mb-1 font-bold">Gaji Pokok Staff (Rp)</label>
                <input
                  type="number"
                  value={adjBasePay}
                  onChange={(e) => setAdjBasePay(Number(e.target.value))}
                  className="w-full bg-[#041a12] border border-emerald-900/80 rounded-2xl px-4 py-3 text-emerald-100 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-emerald-300/80 mb-1 font-bold">Service Charge / Insentif (Rp)</label>
                <input
                  type="number"
                  value={adjServiceCharge}
                  onChange={(e) => setAdjServiceCharge(Number(e.target.value))}
                  className="w-full bg-[#041a12] border border-emerald-900/80 rounded-2xl px-4 py-3 text-emerald-100 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-emerald-300/80 mb-1 font-bold">Pinjaman / Kasbon Staff (Rp)</label>
                <input
                  type="number"
                  value={adjPinjaman}
                  onChange={(e) => setAdjPinjaman(Number(e.target.value))}
                  className="w-full bg-[#041a12] border border-emerald-900/80 rounded-2xl px-4 py-3 text-amber-300 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="p-3 bg-[#041a12] border border-emerald-900/80 rounded-2xl text-[11px] text-emerald-300/80 space-y-1">
                <div className="flex justify-between">
                  <span>Gaji Pokok:</span>
                  <span className="font-bold text-emerald-200">Rp {adjBasePay.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Charge:</span>
                  <span className="font-bold text-emerald-400">+Rp {adjServiceCharge.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pinjaman/Kasbon:</span>
                  <span className="font-bold text-amber-400">-Rp {adjPinjaman.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Potongan Telat:</span>
                  <span className="font-bold text-rose-400">-Rp {selectedEditAdjModal.lateDeduction.toLocaleString('id-ID')}</span>
                </div>
                <div className="border-t border-emerald-900/80 pt-1.5 flex justify-between font-black text-emerald-200">
                  <span>Perkiraan Gaji Bersih:</span>
                  <span>
                    Rp {Math.max(0, adjBasePay + adjServiceCharge + selectedEditAdjModal.overtimePay + selectedEditAdjModal.bonusPay - adjPinjaman - selectedEditAdjModal.lateDeduction).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSavingAdj}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-colors shadow-lg shadow-emerald-950/50"
              >
                {isSavingAdj ? 'Saving...' : 'SIMPAN PERUBAHAN GAJI'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Webhook Result Modal */}
      {webhookResult && (
        <div className="fixed inset-0 z-[4500] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#082b1d] border border-emerald-800 rounded-3xl max-w-lg w-full p-6 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setWebhookResult(null)}
              className="absolute top-4 right-4 text-emerald-300/70 hover:text-white p-2 rounded-xl bg-emerald-950 border border-emerald-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-emerald-100">Disbursement API Berhasil!</h3>
                <p className="text-xs text-emerald-300/70">Payload dikirim ke Gateway Pihak Ke-3</p>
              </div>
            </div>

            <div className="bg-[#041a12] p-4 rounded-2xl border border-emerald-900/80 text-xs font-mono space-y-2 overflow-x-auto">
              <p className="text-emerald-400 font-bold">// Response API Payroll Pihak Ke-3</p>
              <pre className="text-emerald-200 text-[11px] leading-relaxed">
                {JSON.stringify(webhookResult, null, 2)}
              </pre>
            </div>

            <button
              onClick={() => setWebhookResult(null)}
              className="w-full bg-emerald-500 text-emerald-950 font-bold py-3.5 rounded-2xl text-xs hover:bg-emerald-400 transition-colors"
            >
              Selesai & Tutup
            </button>
          </div>
        </div>
      )}

      {/* Payslip & WhatsApp Modal */}
      {selectedPayslip && (
        <div className="fixed inset-0 z-[4500] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#082b1d] border border-emerald-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedPayslip(null)}
              className="absolute top-4 right-4 text-emerald-300/70 hover:text-white p-2 rounded-xl bg-emerald-950 border border-emerald-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3 border-b border-emerald-900/80 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-emerald-100 uppercase tracking-tight">
                  Slip Gaji Karyawan
                </h3>
                <p className="text-xs text-emerald-300/70">
                  Pratinjau Slip Gaji & Kirim Langsung via WhatsApp
                </p>
              </div>
            </div>

            {/* Document Preview Card */}
            <div className="bg-[#041a12] border border-emerald-900/90 rounded-2xl p-5 space-y-4 text-xs">
              {/* Slip Header */}
              <div className="text-center border-b border-emerald-900/60 pb-3">
                <h4 className="text-lg font-black text-emerald-300 tracking-wider">KOPI SKALA</h4>
                <p className="text-[11px] font-bold text-emerald-200/80 uppercase">Slip Gaji Resmi Karyawan</p>
                <p className="text-[10px] text-emerald-400/60 mt-0.5">
                  Periode: {new Date(selectedMonth + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                </p>
              </div>

              {/* Staff Details */}
              <div className="grid grid-cols-2 gap-2 text-stone-300 font-medium bg-[#020d09] p-3 rounded-xl border border-emerald-900/50">
                <div>
                  <span className="text-emerald-400/60 text-[10px] uppercase font-bold block">Nama Staff:</span>
                  <span className="font-bold text-white text-sm">{selectedPayslip.payroll.staffName}</span>
                </div>
                <div>
                  <span className="text-emerald-400/60 text-[10px] uppercase font-bold block">Jabatan:</span>
                  <span className="font-bold text-emerald-300">{selectedPayslip.payroll.position}</span>
                </div>
                <div className="mt-1">
                  <span className="text-emerald-400/60 text-[10px] uppercase font-bold block">Tgl Penggajian:</span>
                  <span className="font-bold text-amber-300">Tanggal {selectedPayslip.payroll.paydayDate || 1} Setiap Bulan</span>
                </div>
                <div className="mt-1">
                  <span className="text-emerald-400/60 text-[10px] uppercase font-bold block">Total Kehadiran:</span>
                  <span className="font-bold text-emerald-200">{selectedPayslip.payroll.totalShiftsWorked} Shift ({selectedPayslip.payroll.totalHoursWorked.toFixed(1)} Jam)</span>
                </div>
              </div>

              {/* Financial Breakdown */}
              <div className="space-y-3">
                {/* Penerimaan */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold text-emerald-400 border-b border-emerald-900/60 pb-1 text-[11px] uppercase">
                    <span>A. Penerimaan</span>
                    <span>Jumlah</span>
                  </div>
                  <div className="flex justify-between text-emerald-200/90">
                    <span>Gaji Pokok</span>
                    <span>Rp {selectedPayslip.payroll.basePay.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-emerald-200/90">
                    <span>Service Charge / Insentif</span>
                    <span>Rp {(selectedPayslip.payroll.serviceCharge || 0).toLocaleString('id-ID')}</span>
                  </div>
                  {selectedPayslip.payroll.bonusPay > 0 && (
                    <div className="flex justify-between text-emerald-200/90">
                      <span>Bonus</span>
                      <span>Rp {selectedPayslip.payroll.bonusPay.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-emerald-300 pt-1 border-t border-emerald-900/40 text-[11px]">
                    <span>Total Penerimaan</span>
                    <span>Rp {(selectedPayslip.payroll.basePay + (selectedPayslip.payroll.serviceCharge || 0) + (selectedPayslip.payroll.bonusPay || 0)).toLocaleString('id-ID')}</span>
                  </div>
                </div>

                {/* Potongan */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold text-rose-400 border-b border-emerald-900/60 pb-1 text-[11px] uppercase">
                    <span>B. Potongan</span>
                    <span>Jumlah</span>
                  </div>
                  <div className="flex justify-between text-amber-300/90">
                    <span>Pinjaman / Kasbon</span>
                    <span>-Rp {(selectedPayslip.payroll.pinjaman || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-rose-300/90">
                    <span>Denda Keterlambatan ({selectedPayslip.payroll.totalLateMinutes} mnt)</span>
                    <span>-Rp {selectedPayslip.payroll.lateDeduction.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-rose-300 pt-1 border-t border-emerald-900/40 text-[11px]">
                    <span>Total Potongan</span>
                    <span>-Rp {((selectedPayslip.payroll.pinjaman || 0) + selectedPayslip.payroll.lateDeduction).toLocaleString('id-ID')}</span>
                  </div>
                </div>

                {/* Net Take Home Pay */}
                <div className="bg-emerald-950/90 border border-emerald-500/40 p-3.5 rounded-xl flex items-center justify-between text-emerald-100">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-400 uppercase block">TOTAL GAJI BERSIH (TAKE HOME PAY)</span>
                    <span className="text-xs text-emerald-300/70">Pembayaran via Transfer / Tunai</span>
                  </div>
                  <span className="text-xl font-black text-emerald-300">
                    Rp {selectedPayslip.payroll.netPayable.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            {/* Phone Number Input for WhatsApp */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Nomor WhatsApp Staff (Format: 08xx atau 628xx):</span>
              </label>
              <input
                type="text"
                value={selectedPayslip.phone}
                onChange={(e) => setSelectedPayslip({ ...selectedPayslip, phone: e.target.value })}
                placeholder="Contoh: 081234567890"
                className="w-full bg-[#041a12] border border-emerald-900/80 rounded-xl px-3.5 py-2.5 text-xs text-emerald-100 font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2 border-t border-emerald-900/80">
              <button
                onClick={handleSendWA}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black py-3 rounded-2xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all active:scale-[0.98]"
              >
                <MessageSquare className="w-4 h-4 fill-emerald-950" />
                <span>Kirim Slip Gaji via WhatsApp (WA)</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleCopyWA}
                  className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  {copiedWA ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedWA ? 'Tersalin!' : 'Salin Teks WA'}</span>
                </button>

                <button
                  onClick={handleDownloadPayslipPDF}
                  className="bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/80 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Unduh Slip PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
