import React, { useEffect, useState } from 'react';
import {
  fetchCareers,
  fetchOrganizations,
  saveExperiences,
  uploadMedia,
} from '../../utils/adminData';
import { Experience } from '../../types';
import { Plus, Pencil, Trash2, X, Upload, Check, Briefcase, Building, GripVertical, MoveUp, MoveDown } from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────
const inputCls =
  'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/60 transition-all text-sm';

const textareaCls =
  'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/60 transition-all text-sm resize-y min-h-[100px]';

const Field: React.FC<{ label: string; children: React.ReactNode; hint?: string }> = ({
  label,
  children,
  hint,
}) => (
  <div>
    <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-2">
      {label}
    </label>
    {children}
    {hint && <p className="text-[11px] text-white/25 mt-1">{hint}</p>}
  </div>
);

const emptyExp = (): Experience => ({
  title: '',
  company: '',
  period: '',
  description: '',
  image: '',
  skills: [],
});

// ── Delete modal ──────────────────────────────────────────
const DeleteModal: React.FC<{ title: string; onConfirm: () => void; onCancel: () => void }> = ({
  title,
  onConfirm,
  onCancel,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
    <div className="bg-[#0f0f1a] border border-white/10 rounded-2xl p-8 max-w-sm w-full">
      <h3 className="text-lg font-bold text-white mb-2">Hapus Entry?</h3>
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

// ── Form Modal ────────────────────────────────────────────
const ExperienceForm: React.FC<{
  initial?: Experience;
  onSave: (e: Experience) => void;
  onClose: () => void;
}> = ({ initial, onSave, onClose }) => {
  const [form, setForm] = useState<Experience>(
    initial
      ? { ...initial, skills: [...initial.skills] }
      : emptyExp(),
  );
  const [skillInput, setSkillInput] = useState(
    initial ? initial.skills.join(', ') : '',
  );
  const [uploading, setUploading] = useState(false);

  const set = <K extends keyof Experience>(field: K, value: Experience[K]) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMedia(file, 'journey');
      set('image', url);
    } catch (err) {
      alert(err instanceof Error ? `Gagal upload gambar: ${err.message}` : 'Gagal upload gambar.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const skills = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSave({ ...form, skills });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/75 backdrop-blur-md">
      <div className="bg-[#0f0f1a] border border-white/15 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-6 md:px-8 py-5 border-b border-white/10 bg-[#141424] shrink-0">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              {initial ? 'Edit Entry' : 'Tambah Entry Baru'}
              {form.title && (
                <span className="text-sm font-normal text-purple-400 opacity-80">
                  — {form.title}
                </span>
              )}
            </h3>
            <p className="text-xs text-white/40 mt-0.5">
              Isi data pengalaman atau perjalanan karir / organisasi.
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
        <form onSubmit={handleSubmit} id="journey-form" className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Col */}
            <div className="space-y-4">
              <Field label="Posisi / Jabatan">
                <input
                  type="text"
                  className={inputCls}
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                  placeholder="contoh: Project Manager, bluAmbassador"
                  required
                />
              </Field>

              <Field label="Perusahaan / Organisasi">
                <input
                  type="text"
                  className={inputCls}
                  value={form.company}
                  onChange={(e) => set('company', e.target.value)}
                  placeholder="contoh: Motion Laboratory Telkom University"
                  required
                />
              </Field>

              <Field label="Periode">
                <input
                  type="text"
                  className={inputCls}
                  value={form.period}
                  onChange={(e) => set('period', e.target.value)}
                  placeholder="contoh: August 2025 - Present"
                  required
                />
              </Field>

              <Field
                label="Skills"
                hint="Pisahkan dengan koma, contoh: Leadership, Project Management"
              >
                <input
                  type="text"
                  className={inputCls}
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Leadership, Project Management, ERP"
                />
              </Field>
            </div>

            {/* Right Col */}
            <div className="space-y-4">
              <Field label="Deskripsi" hint="Gunakan • di awal baris untuk poin-poin capaian">
                <textarea
                  className={`${textareaCls} min-h-[110px]`}
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="• Memimpin tim project...&#10;• Mencapai target KPI..."
                  required
                />
              </Field>

              <Field label="Gambar / Foto Milestone (opsional)" hint="Upload foto atau masukkan nama file/URL">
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
                  placeholder="Atau path / URL (contoh: /pmmotion.jpeg)"
                />
                {form.image && (
                  <div className="mt-3 relative w-full h-28 rounded-xl overflow-hidden border border-white/10 bg-white/5">
                    <img src={form.image} alt="preview" className="w-full h-full object-cover" />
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
            form="journey-form"
            disabled={uploading}
            className="px-8 py-3 rounded-xl text-white text-sm font-bold transition-all flex items-center gap-2 shadow-lg shadow-purple-500/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #6d28d9, #7c3aed)' }}
          >
            <Check size={18} />
            Simpan Entry
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Entry Card with Drag and Drop ─────────────────────────
const EntryCard: React.FC<{
  exp: Experience;
  index: number;
  total: number;
  isDragging: boolean;
  isDragOver: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: (e: React.DragEvent) => void;
}> = ({
  exp,
  index,
  total,
  isDragging,
  isDragOver,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
}) => (
  <div
    draggable
    onDragStart={onDragStart}
    onDragOver={onDragOver}
    onDragLeave={onDragLeave}
    onDrop={onDrop}
    onDragEnd={onDragEnd}
    className={`group flex items-center gap-4 p-4 md:p-5 rounded-2xl border transition-all duration-200 select-none ${
      isDragging
        ? 'opacity-40 border-purple-500/80 bg-purple-500/10 scale-[0.98]'
        : isDragOver
        ? 'border-purple-400 bg-purple-500/15 shadow-lg shadow-purple-500/20 translate-y-1'
        : 'border-white/8 bg-white/3 hover:border-white/20 hover:bg-white/5'
    }`}
  >
    {/* Drag Grip Handle */}
    <div
      title="Tahan dan geser untuk mengurutkan"
      className="flex flex-col items-center justify-center p-2 rounded-xl text-white/25 group-hover:text-purple-400 hover:bg-white/5 cursor-grab active:cursor-grabbing transition-colors shrink-0"
    >
      <GripVertical size={20} />
      <span className="text-[10px] font-bold text-white/30 group-hover:text-purple-300 tabular-nums">
        #{index + 1}
      </span>
    </div>

    {/* Image */}
    {exp.image ? (
      <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden shrink-0 border border-white/10">
        <img src={exp.image} alt={exp.title} className="w-full h-full object-cover pointer-events-none" />
      </div>
    ) : (
      <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-white/5 shrink-0 flex items-center justify-center border border-white/10">
        <Briefcase size={20} className="text-white/20" />
      </div>
    )}

    {/* Content */}
    <div className="flex-1 min-w-0 pointer-events-none">
      <p className="text-sm md:text-base font-bold text-white leading-tight">{exp.title}</p>
      <p className="text-xs md:text-sm text-purple-400 mt-0.5">{exp.company}</p>
      <p className="text-xs text-white/40 mt-0.5">{exp.period}</p>
      <div className="flex flex-wrap gap-1.5 mt-2">
        {exp.skills.slice(0, 4).map((s) => (
          <span
            key={s}
            className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-white/60"
          >
            {s}
          </span>
        ))}
        {exp.skills.length > 4 && (
          <span className="text-[10px] text-white/40">+{exp.skills.length - 4}</span>
        )}
      </div>
    </div>

    {/* Quick Reorder Buttons (Up/Down) & Actions */}
    <div className="flex items-center gap-1.5 shrink-0">
      {/* Move Up / Down */}
      <div className="flex flex-col gap-1 mr-1">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          title="Geser ke atas"
          className="p-1.5 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
        >
          <MoveUp size={13} />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === total - 1}
          title="Geser ke bawah"
          className="p-1.5 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
        >
          <MoveDown size={13} />
        </button>
      </div>

      {/* Edit & Delete */}
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={onEdit}
          title="Edit"
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-purple-500/50 hover:bg-purple-500/10 transition-all"
        >
          <Pencil size={15} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          title="Hapus"
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/10 transition-all"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  </div>
);

// ── Main Component ────────────────────────────────────────
type JourneyTab = 'career' | 'organization';

const AdminJourney: React.FC = () => {
  const [activeTab, setActiveTab] = useState<JourneyTab>('career');
  const [careers, setCareers] = useState<Experience[]>([]);
  const [orgs, setOrgs] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  // Drag state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([fetchCareers(), fetchOrganizations()]).then(([c, o]) => {
      setCareers(c);
      setOrgs(o);
      setLoading(false);
    });
  }, []);

  const items = activeTab === 'career' ? careers : orgs;
  const setItems = activeTab === 'career' ? setCareers : setOrgs;

  const commit = async (next: Experience[]) => {
    const prev = items;
    setItems(next);
    try {
      const synced = await saveExperiences(activeTab, next);
      setItems(synced);
    } catch (err) {
      setItems(prev);
      alert(err instanceof Error ? `Gagal menyimpan: ${err.message}` : 'Gagal menyimpan.');
    }
  };

  const handleSave = async (e: Experience) => {
    if (editIndex !== null) {
      await commit(items.map((item, i) => (i === editIndex ? e : item)));
    } else {
      await commit([...items, e]);
    }
    setShowForm(false);
    setEditIndex(null);
  };

  const handleDelete = async () => {
    if (deleteIndex === null) return;
    await commit(items.filter((_, i) => i !== deleteIndex));
    setDeleteIndex(null);
  };

  // Reorder handlers
  const moveItem = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    commit(next);
  };

  // HTML5 Drag and drop handlers
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      moveItem(draggedIndex, targetIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Journey & Roadmap</h2>
          <p className="text-sm text-white/40 mt-1">
            {loading ? 'Memuat data...' : `${items.length} entry di tab ini`} — <span className="text-purple-400 font-medium">geser / drag kartu untuk mengatur urutan timeline</span>
          </p>
        </div>
        <button
          onClick={() => { setEditIndex(null); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-bold transition-all shadow-lg shadow-purple-500/20 hover:scale-[1.02] active:scale-[0.98] shrink-0 w-fit"
          style={{ background: 'linear-gradient(135deg, #6d28d9, #7c3aed)' }}
        >
          <Plus size={16} />
          Tambah Entry
        </button>
      </div>

      {/* Tab Switch */}
      <div className="flex gap-2 p-1.5 rounded-xl border border-white/10 bg-white/3 w-fit mb-6">
        {([
          { id: 'career', label: 'Career', Icon: Briefcase },
          { id: 'organization', label: 'Organization', Icon: Building },
        ] as { id: JourneyTab; label: string; Icon: typeof Briefcase }[]).map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === id
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'text-white/40 hover:text-white'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Reorderable List */}
      <div className="space-y-3">
        {items.map((exp, i) => (
          <EntryCard
            key={exp.title + exp.company + i}
            exp={exp}
            index={i}
            total={items.length}
            isDragging={draggedIndex === i}
            isDragOver={dragOverIndex === i}
            onEdit={() => { setEditIndex(i); setShowForm(true); }}
            onDelete={() => setDeleteIndex(i)}
            onMoveUp={() => moveItem(i, i - 1)}
            onMoveDown={() => moveItem(i, i + 1)}
            onDragStart={() => handleDragStart(i)}
            onDragOver={(e) => handleDragOver(e, i)}
            onDragLeave={handleDragLeave}
            onDrop={() => handleDrop(i)}
            onDragEnd={handleDragEnd}
          />
        ))}
      </div>

      {items.length === 0 && (
        <div className="text-center py-24 text-white/20 border border-dashed border-white/10 rounded-2xl">
          <p className="text-lg">Belum ada entry.</p>
          <p className="text-sm mt-1">Klik "Tambah Entry" untuk menambahkan.</p>
        </div>
      )}

      {/* Modals */}
      {showForm && (
        <ExperienceForm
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

export default AdminJourney;
