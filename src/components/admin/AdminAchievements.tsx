import React, { useEffect, useState } from 'react';
import {
  fetchAchievements,
  upsertAchievement,
  deleteAchievement,
  uploadMedia,
} from '../../utils/adminData';
import { Achievement } from '../../types';
import { Plus, Pencil, Trash2, X, Upload, Check } from 'lucide-react';

// ── Reusable styled input ────────────────────────────────
const Field: React.FC<{
  label: string;
  children: React.ReactNode;
  hint?: string;
}> = ({ label, children, hint }) => (
  <div>
    <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-2">
      {label}
    </label>
    {children}
    {hint && <p className="text-[11px] text-white/25 mt-1">{hint}</p>}
  </div>
);

const inputCls =
  'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/60 transition-all text-sm';

// ── Empty form state ─────────────────────────────────────
const emptyForm = (): Achievement => ({ title: '', issuer: '', image: '' });

// ── Delete Confirm Modal ─────────────────────────────────
const DeleteModal: React.FC<{
  title: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ title, onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
    <div className="bg-[#0f0f1a] border border-white/10 rounded-2xl p-8 max-w-sm w-full">
      <h3 className="text-lg font-bold text-white mb-2">Hapus Achievement?</h3>
      <p className="text-sm text-white/50 mb-6">
        "<span className="text-white/80">{title}</span>" akan dihapus permanen.
      </p>
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-bold text-white/60 hover:bg-white/5 transition-all"
        >
          Batal
        </button>
        <button
          onClick={onConfirm}
          className="flex-1 py-3 rounded-xl bg-red-500/80 hover:bg-red-500 text-white text-sm font-bold transition-all"
        >
          Hapus
        </button>
      </div>
    </div>
  </div>
);

// ── Form Modal ───────────────────────────────────────────
const AchievementForm: React.FC<{
  initial?: Achievement;
  onSave: (a: Achievement) => void;
  onClose: () => void;
}> = ({ initial, onSave, onClose }) => {
  const [form, setForm] = useState<Achievement>(initial ?? emptyForm());
  const [uploading, setUploading] = useState(false);

  const set = (field: keyof Achievement, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMedia(file, 'achievements');
      set('image', url);
    } catch (err) {
      alert(err instanceof Error ? `Gagal upload gambar: ${err.message}` : 'Gagal upload gambar.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.issuer) return;
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/75 backdrop-blur-md">
      <div className="bg-[#0f0f1a] border border-white/15 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-6 md:px-8 py-5 border-b border-white/10 bg-[#141424] shrink-0">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              {initial ? 'Edit Achievement' : 'Tambah Achievement Baru'}
              {form.title && (
                <span className="text-sm font-normal text-purple-400 opacity-80">
                  — {form.title}
                </span>
              )}
            </h3>
            <p className="text-xs text-white/40 mt-0.5">
              Isi data penghargaan atau pencapaian.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} id="achievement-form" className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Col: Info */}
            <div className="space-y-4">
              <Field label="Judul Penghargaan">
                <input
                  type="text"
                  className={inputCls}
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                  placeholder="Nama penghargaan / pencapaian"
                  required
                />
              </Field>

              <Field label="Penerbit / Issuer">
                <input
                  type="text"
                  className={inputCls}
                  value={form.issuer}
                  onChange={(e) => set('issuer', e.target.value)}
                  placeholder="Organisasi atau lembaga penerbit"
                  required
                />
              </Field>
            </div>

            {/* Right Col: Media */}
            <div className="space-y-4">
              <Field label="Gambar Sertifikat / Bukti" hint="Upload foto (dikompres otomatis) atau isi path / URL">
                <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-white/20 hover:border-purple-500/50 cursor-pointer transition-all bg-white/3 mb-2">
                  <Upload size={16} className="text-purple-400 shrink-0" />
                  <span className="text-sm text-white/50">
                    {uploading ? 'Mengkompres...' : 'Pilih file gambar'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                </label>
                <input
                  type="text"
                  className={inputCls}
                  value={form.image.startsWith('data:') ? '' : form.image}
                  onChange={(e) => set('image', e.target.value)}
                  placeholder="Atau path URL (contoh: /pandi-award.jpg)"
                />
                {form.image && (
                  <div className="mt-3 relative w-full h-32 rounded-xl overflow-hidden border border-white/10 bg-white/5">
                    <img
                      src={form.image}
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </Field>
            </div>
          </div>
        </form>

        {/* Sticky Footer */}
        <div className="flex items-center justify-between px-6 md:px-8 py-4 border-t border-white/10 bg-[#141424] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 rounded-xl border border-white/15 text-sm font-bold text-white/70 hover:text-white hover:bg-white/5 transition-all"
          >
            Batal
          </button>
          <button
            type="submit"
            form="achievement-form"
            disabled={uploading}
            className="px-8 py-3 rounded-xl text-white text-sm font-bold transition-all flex items-center gap-2 shadow-lg shadow-purple-500/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #6d28d9, #7c3aed)' }}
          >
            <Check size={18} />
            Simpan Achievement
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main Component ───────────────────────────────────────
const AdminAchievements: React.FC = () => {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchAchievements().then((data) => {
      setItems(data);
      setLoading(false);
    });
  }, []);

  const handleSave = async (a: Achievement) => {
    try {
      const sortOrder = editIndex !== null ? editIndex : items.length;
      const updated = await upsertAchievement(a, sortOrder);
      setItems(updated);
      setShowForm(false);
      setEditIndex(null);
    } catch (err) {
      alert(err instanceof Error ? `Gagal menyimpan: ${err.message}` : 'Gagal menyimpan.');
    }
  };

  const handleDelete = async () => {
    if (deleteIndex === null) return;
    const target = items[deleteIndex];
    if (!target?.id) return;
    try {
      const updated = await deleteAchievement(target.id);
      setItems(updated);
      setDeleteIndex(null);
    } catch (err) {
      alert(err instanceof Error ? `Gagal menghapus: ${err.message}` : 'Gagal menghapus.');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Achievement & Honor Wall</h2>
          <p className="text-sm text-white/40 mt-1">{loading ? 'Memuat data...' : `${items.length} item terdaftar`}</p>
        </div>
        <button
          onClick={() => { setEditIndex(null); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-bold transition-all"
          style={{ background: 'linear-gradient(135deg, #6d28d9, #7c3aed)' }}
        >
          <Plus size={16} />
          Tambah
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {items.map((a, i) => (
          <div
            key={i}
            className="relative group rounded-2xl border border-white/8 overflow-hidden bg-white/3"
          >
            {/* Image */}
            <div className="aspect-[4/3] w-full overflow-hidden">
              {a.image ? (
                <img
                  src={a.image}
                  alt={a.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full bg-white/5 flex items-center justify-center text-white/20 text-xs">
                  No Image
                </div>
              )}
            </div>

            {/* Info */}
            <div className="p-4">
              <p className="text-sm font-bold text-white leading-snug">{a.title}</p>
              <p className="text-xs text-white/40 mt-1">{a.issuer}</p>
            </div>

            {/* Actions */}
            <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => { setEditIndex(i); setShowForm(true); }}
                className="p-2 rounded-xl bg-black/70 border border-white/10 text-white/70 hover:text-white hover:border-purple-500/50 transition-all backdrop-blur-sm"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => setDeleteIndex(i)}
                className="p-2 rounded-xl bg-black/70 border border-white/10 text-white/70 hover:text-red-400 hover:border-red-500/30 transition-all backdrop-blur-sm"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {items.length === 0 && (
        <div className="text-center py-24 text-white/20">
          <p className="text-lg">Belum ada achievement.</p>
          <p className="text-sm mt-1">Klik "Tambah" untuk menambahkan.</p>
        </div>
      )}

      {/* Modals */}
      {showForm && (
        <AchievementForm
          initial={editIndex !== null ? items[editIndex] : undefined}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditIndex(null); }}
        />
      )}
      {deleteIndex !== null && (
        <DeleteModal
          title={items[deleteIndex]?.title ?? ''}
          onConfirm={handleDelete}
          onCancel={() => setDeleteIndex(null)}
        />
      )}
    </div>
  );
};

export default AdminAchievements;
