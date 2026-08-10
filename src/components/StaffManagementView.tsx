import React, { useState } from 'react';
import { Users, Plus, Edit, Trash2, Phone, ShieldCheck, Sparkles, X, AlertTriangle } from 'lucide-react';
import { Staff, PositionType, ShiftType } from '../types';

interface StaffManagementViewProps {
  staffList: Staff[];
  onStaffSaved: () => void;
}

export const StaffManagementView: React.FC<StaffManagementViewProps> = ({
  staffList,
  onStaffSaved
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [staffToDelete, setStaffToDelete] = useState<Staff | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    position: 'Barista' as PositionType,
    phone: '',
    hourlyRate: 28000,
    monthlyBaseSalary: 1500000,
    serviceChargeDefault: 100000,
    paydayDate: 1,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    pin: '1234'
  });

  const handleOpenAdd = () => {
    setEditingStaff(null);
    setFormData({
      name: '',
      position: 'Barista',
      phone: '0812-0000-0000',
      hourlyRate: 28000,
      monthlyBaseSalary: 1500000,
      serviceChargeDefault: 100000,
      paydayDate: 1,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      pin: '1234'
    });
    setShowModal(true);
  };

  const handleOpenEdit = (st: Staff) => {
    setEditingStaff(st);
    setFormData({
      name: st.name,
      position: st.position,
      phone: st.phone,
      hourlyRate: st.hourlyRate,
      monthlyBaseSalary: st.monthlyBaseSalary !== undefined ? st.monthlyBaseSalary : (st.hourlyRate * 8 * 25),
      serviceChargeDefault: st.serviceChargeDefault !== undefined ? st.serviceChargeDefault : 0,
      paydayDate: st.paydayDate || 1,
      avatarUrl: st.avatarUrl,
      pin: st.pin || '1234'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Partial<Staff> = {
        ...formData,
        id: editingStaff ? editingStaff.id : undefined,
        active: true
      };

      const res = await fetch('/api/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowModal(false);
        onStaffSaved();
      }
    } catch (err) {
      console.error('Error saving staff:', err);
    }
  };

  const confirmDeleteStaff = async () => {
    if (!staffToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/staff/${staffToDelete.id}`, { method: 'DELETE' });
      if (res.ok) {
        setStaffToDelete(null);
        onStaffSaved();
      }
    } catch (err) {
      console.error('Error deleting staff:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold text-amber-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>MANAJEMEN TIM STAFF KOPI SKALA</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-100">
            Kelola Profil & Foto Biometrik Staff
          </h2>
          <p className="text-stone-400 text-sm mt-0.5">
            Daftar staff resmi, foto referensi biometrik wajah AI, shift preference, dan penetapan gaji.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-5 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-amber-900/30 transition-all text-xs uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Staff Baru</span>
        </button>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staffList.map((st) => (
          <div key={st.id} className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl relative group hover:border-stone-700 transition-all space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={st.avatarUrl}
                  alt={st.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-500/60 shadow-md"
                />
                <div>
                  <h3 className="font-bold text-stone-100 text-base">{st.name}</h3>
                  <span className="inline-block bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold mt-0.5">
                    {st.position}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEdit(st)}
                  className="p-2 text-stone-400 hover:text-amber-400 bg-stone-800 rounded-xl hover:bg-stone-700 border border-stone-700 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setStaffToDelete(st)}
                  className="p-2 text-stone-400 hover:text-rose-400 bg-stone-800 rounded-xl hover:bg-stone-700 border border-stone-700 transition-colors"
                  title="Hapus Staff"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-xs text-stone-400 pt-2 border-t border-stone-800/80">
              <div className="flex items-center justify-between">
                <span>No HP / WhatsApp:</span>
                <span className="font-bold text-stone-200">{st.phone}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Tgl Penggajian:</span>
                <span className="font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-lg">Tgl {st.paydayDate || 1}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Gaji Pokok Bulanan:</span>
                <span className="font-bold text-emerald-400">Rp {(st.monthlyBaseSalary !== undefined ? st.monthlyBaseSalary : (st.hourlyRate * 8 * 25)).toLocaleString('id-ID')}</span>
              </div>
              {st.serviceChargeDefault !== undefined && (
                <div className="flex items-center justify-between">
                  <span>Service Charge:</span>
                  <span className="font-bold text-emerald-300">Rp {st.serviceChargeDefault.toLocaleString('id-ID')}</span>
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center gap-2 text-[11px] text-emerald-400 font-semibold bg-emerald-500/5 p-2.5 rounded-xl border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Foto Referensi Biometrik Wajah AI Siap</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[4000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-lg w-full p-6 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white p-2 rounded-xl bg-stone-800 border border-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-stone-100">
              {editingStaff ? 'Edit Staff' : 'Tambah Staff Baru'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-400 mb-1 font-bold">Nama Lengkap Staff</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-400 mb-1 font-bold">Jabatan Staff</label>
                  <select
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value as PositionType })}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2.5 text-stone-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Back Office">Back Office</option>
                    <option value="Accounting">Accounting</option>
                    <option value="Kasir">Kasir</option>
                    <option value="Head Barista">Head Barista</option>
                    <option value="Barista">Barista</option>
                    <option value="Asisten Barista">Asisten Barista</option>
                    <option value="Captain Waiters">Captain Waiters</option>
                    <option value="Head Waiters">Head Waiters</option>
                    <option value="Waiters">Waiters</option>
                    <option value="Senior Kitchen">Senior Kitchen</option>
                    <option value="Kitchen Prasmanan">Kitchen Prasmanan</option>
                    <option value="Ass.Kitchen">Ass.Kitchen</option>
                    <option value="Assisten Kitchen">Assisten Kitchen</option>
                    <option value="PKL">PKL</option>
                    <option value="Kitchen Staff">Kitchen Staff</option>
                    <option value="Store Manager">Store Manager</option>
                  </select>
                </div>

                <div>
                  <label className="block text-stone-400 mb-1 font-bold">No WhatsApp / HP</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-400 mb-1 font-bold">Gaji Pokok Bulanan (Rp)</label>
                  <input
                    type="number"
                    required
                    value={formData.monthlyBaseSalary}
                    onChange={(e) => setFormData({ ...formData, monthlyBaseSalary: Number(e.target.value) })}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-emerald-300 font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-stone-400 mb-1 font-bold">Service (Insentif) (Rp)</label>
                  <input
                    type="number"
                    required
                    value={formData.serviceChargeDefault}
                    onChange={(e) => setFormData({ ...formData, serviceChargeDefault: Number(e.target.value) })}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-amber-400 mb-1 font-bold">Tanggal Penggajian (Tgl)</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={formData.paydayDate}
                    onChange={(e) => setFormData({ ...formData, paydayDate: Number(e.target.value) })}
                    className="w-full bg-stone-950 border border-amber-800/60 rounded-xl px-4 py-2.5 text-amber-300 font-extrabold focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-stone-400 mb-1 font-bold">Tarif Lembur / Jam (Rp)</label>
                  <input
                    type="number"
                    required
                    value={formData.hourlyRate}
                    onChange={(e) => setFormData({ ...formData, hourlyRate: Number(e.target.value) })}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-400 mb-1 font-bold">URL Foto Profil Reference Wajah AI</label>
                <input
                  type="text"
                  required
                  value={formData.avatarUrl}
                  onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-black py-3.5 rounded-xl uppercase tracking-wider text-xs shadow-lg shadow-amber-900/40 transition-all mt-2"
              >
                Simpan Staff
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {staffToDelete && (
        <div className="fixed inset-0 z-[4000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-md w-full p-6 space-y-5 relative shadow-2xl">
            <button
              onClick={() => setStaffToDelete(null)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white p-2 rounded-xl bg-stone-800 border border-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-stone-100">Konfirmasi Hapus Staff</h3>
                <p className="text-xs text-stone-400">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>

            <p className="text-xs text-stone-300 leading-relaxed bg-stone-950 p-4 rounded-xl border border-stone-800">
              Apakah Anda yakin ingin menghapus staf <strong className="text-amber-400">{staffToDelete.name}</strong> ({staffToDelete.position})? Data profil staf akan terhapus dari daftar.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStaffToDelete(null)}
                className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-xs border border-stone-700 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteStaff}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-900/40 transition-colors flex items-center gap-2"
              >
                {isDeleting ? 'Menghapus...' : 'Ya, Hapus Staff'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
