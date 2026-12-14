import React, { useEffect, useState } from 'react';
import { fetchProjects, upsertProject, deleteProject, uploadMedia, generateId } from '../../utils/adminData';
import { Project, ProjectMedia } from '../../types';
import {
  Plus, Pencil, Trash2, X, Upload, Check,
  ChevronDown, ChevronUp, GripVertical,
} from 'lucide-react';

// ── Styled helpers ────────────────────────────────────────
const inputCls =
  'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/60 transition-all text-sm';
const textareaCls =
  'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/60 transition-all text-sm resize-y min-h-[80px]';

const Field: React.FC<{ label: string; children: React.ReactNode; hint?: string }> = ({
  label, children, hint,
}) => (
  <div>
    <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-2">
      {label}
    </label>
    {children}
    {hint && <p className="text-[11px] text-white/25 mt-1">{hint}</p>}
  </div>
);

// ── Empty project ─────────────────────────────────────────
const emptyProject = (): Project => ({
  id: '',
  title: '',
  role: '',
  period: '',
  description: '',
  color: '#6d28d9',
  location: { name: '', lat: 0, lng: 0 },
  skills: [],
  image: '',
  thumbnail: '',
  category: '',
  device: '',
  associatedWith: '',
  industry: '',
  year: new Date().getFullYear().toString(),
  overview: '',
  goal: '',
  approach: [],
  collage: [],
  detailSkills: [],
  githubUrl: '',
  demoUrl: '',
  articleUrl: '',
});

// ── Delete modal ──────────────────────────────────────────
const DeleteModal: React.FC<{ title: string; onConfirm: () => void; onCancel: () => void }> = ({
  title, onConfirm, onCancel,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
    <div className="bg-[#0f0f1a] border border-white/10 rounded-2xl p-8 max-w-sm w-full">
      <h3 className="text-lg font-bold text-white mb-2">Hapus Project?</h3>
      <p className="text-sm text-white/50 mb-6">
        "<span className="text-white/80">{title}</span>" akan dihapus permanen.
      </p>
      <div className="flex gap-3">
        <button onClick={onCancel} className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-bold text-white/60 hover:bg-white/5 transition-all">Batal</button>
        <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-red-500/80 hover:bg-red-500 text-white text-sm font-bold transition-all">Hapus</button>
      </div>
    </div>
  </div>
);

// ── Image Upload Field ────────────────────────────────────
const ImageUploadField: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  hint?: string;
}> = ({ label, value, onChange, hint }) => {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMedia(file, 'projects');
      onChange(url);
    } catch (err) {
      alert(err instanceof Error ? `Gagal upload media: ${err.message}` : 'Gagal upload media.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Field label={label} hint={hint}>
      <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-white/20 hover:border-purple-500/50 cursor-pointer transition-all bg-white/3 mb-2">
        <Upload size={16} className="text-purple-400 shrink-0" />
        <span className="text-sm text-white/50">{uploading ? 'Mengkompres...' : 'Upload gambar'}</span>
        <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
      </label>
      <input
        type="text"
        className={inputCls}
        value={value.startsWith('data:') ? '' : value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Atau path / URL (contoh: /BIMO/thumbnail.jpg)"
      />
      {value && (
        <div className="mt-2 h-24 w-full rounded-xl overflow-hidden border border-white/10">
          <img src={value} alt="preview" className="w-full h-full object-cover" />
        </div>
      )}
    </Field>
  );
};

// ── Collage Editor ────────────────────────────────────────
const CollageEditor: React.FC<{
  items: ProjectMedia[];
  onChange: (items: ProjectMedia[]) => void;
}> = ({ items, onChange }) => {
  const addItem = () => {
    if (items.length >= 5) return;
    onChange([...items, { type: 'image', src: '', alt: '' }]);
  };

  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));

  const update = (i: number, field: keyof ProjectMedia, value: string) => {
    onChange(items.map((item, idx) => idx === i ? { ...item, [field]: value } : item));
  };

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="flex gap-3 p-3 rounded-xl border border-white/8 bg-white/3">
          <div className="flex flex-col gap-2 flex-1 min-w-0">
            <div className="flex gap-2">
              <select
                value={item.type}
                onChange={(e) => update(i, 'type', e.target.value)}
                className="px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-white text-xs focus:outline-none focus:border-purple-500/50"
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
              <input
                type="text"
                className={`${inputCls} py-2`}
                value={item.src}
                onChange={(e) => update(i, 'src', e.target.value)}
                placeholder={item.type === 'video' ? '/BIMO/video.mp4' : '/BIMO/foto1.jpg'}
              />
            </div>
            <input
              type="text"
              className={`${inputCls} py-2`}
              value={item.alt ?? ''}
              onChange={(e) => update(i, 'alt', e.target.value)}
              placeholder="Alt text (deskripsi singkat)"
            />
          </div>
          <button
            type="button"
            onClick={() => remove(i)}
            className="self-center p-2 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <X size={14} />
          </button>
        </div>
      ))}
      {items.length < 5 && (
        <button
          type="button"
          onClick={addItem}
          className="w-full py-2.5 rounded-xl border border-dashed border-white/15 text-xs font-bold text-white/30 hover:text-white/60 hover:border-white/30 transition-all flex items-center justify-center gap-2"
        >
          <Plus size={14} />
          Tambah Media
        </button>
      )}
    </div>
  );
};

// ── Approach Editor ───────────────────────────────────────
const ApproachEditor: React.FC<{
  items: { title: string; body: string }[];
  onChange: (items: { title: string; body: string }[]) => void;
}> = ({ items, onChange }) => {
  const add = () => onChange([...items, { title: '', body: '' }]);
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const update = (i: number, field: 'title' | 'body', value: string) =>
    onChange(items.map((item, idx) => idx === i ? { ...item, [field]: value } : item));

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="p-3 rounded-xl border border-white/8 bg-white/3 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              className={`${inputCls} py-2`}
              value={item.title}
              onChange={(e) => update(i, 'title', e.target.value)}
              placeholder="Nama approach..."
            />
            <button type="button" onClick={() => remove(i)} className="p-2 rounded-lg text-white/30 hover:text-red-400 transition-all">
              <X size={14} />
            </button>
          </div>
          <textarea
            className={`${textareaCls} min-h-[60px]`}
            value={item.body}
            onChange={(e) => update(i, 'body', e.target.value)}
            placeholder="Penjelasan approach..."
          />
        </div>
      ))}
      <button type="button" onClick={add} className="w-full py-2.5 rounded-xl border border-dashed border-white/15 text-xs font-bold text-white/30 hover:text-white/60 hover:border-white/30 transition-all flex items-center justify-center gap-2">
        <Plus size={14} />
        Tambah Approach
      </button>
    </div>
  );
};

// ── Section toggle ────────────────────────────────────────
const Section: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({
  title, children, defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-white/8 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-sm font-bold text-white/70 hover:text-white hover:bg-white/3 transition-all"
      >
        {title}
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && <div className="px-5 pb-5 space-y-5 border-t border-white/8 pt-5">{children}</div>}
    </div>
  );
};

// ── Project Form Modal ────────────────────────────────────
const ProjectForm: React.FC<{
  initial?: Project;
  onSave: (p: Project) => void;
  onClose: () => void;
}> = ({ initial, onSave, onClose }) => {
  const [form, setForm] = useState<Project>(
    initial ? { ...initial, skills: [...(initial.skills ?? [])], detailSkills: [...(initial.detailSkills ?? [])], approach: [...(initial.approach ?? [])], collage: [...(initial.collage ?? [])] } : emptyProject(),
  );
  const [skillsInput, setSkillsInput] = useState((initial?.skills ?? []).join(', '));
  const [detailSkillsInput, setDetailSkillsInput] = useState((initial?.detailSkills ?? []).join(', '));

  const set = <K extends keyof Project>(field: K, value: Project[K]) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const skills = skillsInput.split(',').map((s) => s.trim()).filter(Boolean);
    const detailSkills = detailSkillsInput.split(',').map((s) => s.trim()).filter(Boolean);
    const id = form.id || generateId(form.title);
    onSave({ ...form, id, skills, detailSkills });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/75 backdrop-blur-md">
      <div className="bg-[#0f0f1a] border border-white/15 rounded-3xl max-w-6xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-6 md:px-8 py-5 border-b border-white/10 bg-[#141424] shrink-0">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              {initial ? 'Edit Project' : 'Tambah Project Baru'}
              {form.title && (
                <span className="text-sm font-normal text-purple-400 opacity-80">
                  — {form.title}
                </span>
              )}
            </h3>
            <p className="text-xs text-white/40 mt-0.5">
              Isi data detail project untuk ditampilkan di portfolio.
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

        {/* Scrollable Form Body (2-Column Horizontal Layout) */}
        <form onSubmit={handleSubmit} id="project-form" className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* LEFT COLUMN: Basic Info, Skills & Links */}
            <div className="space-y-6">
              <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                  Informasi Dasar
                </h4>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <Field label="Judul Project">
                      <input type="text" className={inputCls} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Contoh: BIMO, AeroBilliard" required />
                    </Field>
                  </div>
                  <div>
                    <Field label="Tahun">
                      <input type="text" className={inputCls} value={form.year ?? ''} onChange={(e) => set('year', e.target.value)} placeholder="2025 / 2026" />
                    </Field>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Role / Posisi">
                    <input type="text" className={inputCls} value={form.role} onChange={(e) => set('role', e.target.value)} placeholder="Project Leader, UI/UX" required />
                  </Field>
                  <Field label="Periode">
                    <input type="text" className={inputCls} value={form.period} onChange={(e) => set('period', e.target.value)} placeholder="Jan 2025 - Mar 2025" required />
                  </Field>
                </div>

                <Field label="Deskripsi Singkat (Card & Carousel)">
                  <textarea className={`${textareaCls} min-h-[70px]`} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Ringkasan singkat project..." required />
                </Field>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Field label="Kategori">
                    <input type="text" className={inputCls} value={form.category ?? ''} onChange={(e) => set('category', e.target.value)} placeholder="Digital Product" />
                  </Field>
                  <Field label="Device">
                    <input type="text" className={inputCls} value={form.device ?? ''} onChange={(e) => set('device', e.target.value)} placeholder="Mobile/Desktop" />
                  </Field>
                  <Field label="Industri">
                    <input type="text" className={inputCls} value={form.industry ?? ''} onChange={(e) => set('industry', e.target.value)} placeholder="Tech, Energy" />
                  </Field>
                  <Field label="Asosiasi">
                    <input type="text" className={inputCls} value={form.associatedWith ?? ''} onChange={(e) => set('associatedWith', e.target.value)} placeholder="Telkom Univ" />
                  </Field>
                </div>

                <Field label="Warna Aksen Project">
                  <div className="flex gap-3 items-center">
                    <input type="color" value={form.color} onChange={(e) => set('color', e.target.value)} className="w-11 h-11 rounded-xl border border-white/20 bg-transparent cursor-pointer" />
                    <input type="text" className={`${inputCls} flex-1`} value={form.color} onChange={(e) => set('color', e.target.value)} placeholder="#6d28d9" />
                  </div>
                </Field>
              </div>

              {/* Skills */}
              <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                  Skills & Keahlian
                </h4>
                <Field label="Skills Utama" hint="Pisahkan dengan koma (ditampilkan di list & card)">
                  <input type="text" className={inputCls} value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="UI/UX Design, Project Management, IoT" />
                </Field>
                <Field label="Detail Skills" hint="Pisahkan dengan koma (ditampilkan di detail page)">
                  <input type="text" className={inputCls} value={detailSkillsInput} onChange={(e) => setDetailSkillsInput(e.target.value)} placeholder="Figma, User Research, Wireframing, System Architecture" />
                </Field>
              </div>

              {/* Links */}
              <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                  Link Eksternal
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field label="GitHub URL">
                    <input type="url" className={inputCls} value={form.githubUrl ?? ''} onChange={(e) => set('githubUrl', e.target.value)} placeholder="https://github.com/..." />
                  </Field>
                  <Field label="Demo URL">
                    <input type="url" className={inputCls} value={form.demoUrl ?? ''} onChange={(e) => set('demoUrl', e.target.value)} placeholder="https://..." />
                  </Field>
                  <Field label="Article URL">
                    <input type="url" className={inputCls} value={form.articleUrl ?? ''} onChange={(e) => set('articleUrl', e.target.value)} placeholder="https://..." />
                  </Field>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Media, Lokasi & Detail Content */}
            <div className="space-y-6">
              {/* Media Upload & Preview */}
              <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                  Media & Gambar
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ImageUploadField
                    label="Gambar / Video Utama"
                    value={form.image ?? ''}
                    onChange={(v) => set('image', v)}
                    hint="Hero showcase (bisa video /BIMO/video.mp4 atau upload gambar)"
                  />
                  <ImageUploadField
                    label="Thumbnail"
                    value={form.thumbnail ?? ''}
                    onChange={(v) => set('thumbnail', v)}
                    hint="Di halaman All Projects"
                  />
                </div>

                <Field label="Collage Media (Maks 5 media untuk detail page)">
                  <CollageEditor
                    items={form.collage ?? []}
                    onChange={(c) => set('collage', c)}
                  />
                </Field>
              </div>

              {/* Lokasi */}
              <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                  Lokasi
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <Field label="Nama Lokasi">
                      <input type="text" className={inputCls} value={form.location?.name ?? ''} onChange={(e) => set('location', { ...form.location, name: e.target.value })} placeholder="Bandung, Pati" />
                    </Field>
                  </div>
                  <div>
                    <Field label="Latitude">
                      <input type="number" step="any" className={inputCls} value={form.location?.lat ?? 0} onChange={(e) => set('location', { ...form.location, lat: parseFloat(e.target.value) || 0 })} />
                    </Field>
                  </div>
                  <div>
                    <Field label="Longitude">
                      <input type="number" step="any" className={inputCls} value={form.location?.lng ?? 0} onChange={(e) => set('location', { ...form.location, lng: parseFloat(e.target.value) || 0 })} />
                    </Field>
                  </div>
                </div>
              </div>

              {/* Konten Detail */}
              <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                  Konten Detail Page
                </h4>
                <Field label="Overview">
                  <textarea className={`${textareaCls} min-h-[70px]`} value={form.overview ?? ''} onChange={(e) => set('overview', e.target.value)} placeholder="Penjelasan menyeluruh tentang project..." />
                </Field>
                <Field label="Goal / Tujuan">
                  <textarea className={`${textareaCls} min-h-[70px]`} value={form.goal ?? ''} onChange={(e) => set('goal', e.target.value)} placeholder="Target dan capaian yang dituju..." />
                </Field>
                <Field label="Approach & Metodologi">
                  <ApproachEditor items={form.approach ?? []} onChange={(a) => set('approach', a)} />
                </Field>
              </div>
            </div>
          </div>
        </form>

        {/* Sticky Footer with Save & Cancel Buttons */}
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
            form="project-form"
            className="px-8 py-3 rounded-xl text-white text-sm font-bold transition-all flex items-center gap-2 shadow-lg shadow-purple-500/20 hover:scale-[1.02] active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #6d28d9, #7c3aed)' }}
          >
            <Check size={18} />
            Simpan Project
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Project Card ──────────────────────────────────────────
const ProjectCard: React.FC<{
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ project, onEdit, onDelete }) => {
  const isVideo = (src: string) => /\.(mp4|webm|mov|ogg)$/i.test(src);

  return (
    <div className="group relative rounded-2xl border border-white/8 overflow-hidden bg-white/3 hover:border-white/15 transition-all">
      {/* Thumbnail */}
      <div className="aspect-[16/9] w-full overflow-hidden">
        {project.thumbnail && isVideo(project.thumbnail) ? (
          <video src={project.thumbnail} className="w-full h-full object-cover" muted playsInline />
        ) : project.thumbnail || project.image ? (
          <img
            src={project.thumbnail || project.image}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-white/5 flex items-center justify-center text-white/20 text-xs">No Image</div>
        )}
      </div>

      {/* Color stripe */}
      <div className="h-1 w-full" style={{ background: project.color }} />

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-bold text-white">{project.title}</p>
            <p className="text-xs text-white/40 mt-0.5">{project.period}</p>
          </div>
          {project.category && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg border border-white/10 text-white/40 shrink-0">
              {project.category}
            </span>
          )}
        </div>
        <p className="text-xs text-white/30 mt-2 line-clamp-2">{project.role}</p>
      </div>

      {/* Actions */}
      <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onEdit} className="p-2 rounded-xl bg-black/70 border border-white/10 text-white/70 hover:text-white hover:border-purple-500/50 transition-all backdrop-blur-sm">
          <Pencil size={14} />
        </button>
        <button onClick={onDelete} className="p-2 rounded-xl bg-black/70 border border-white/10 text-white/70 hover:text-red-400 hover:border-red-500/30 transition-all backdrop-blur-sm">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────
const AdminProjects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects().then((data) => {
      setProjects(data);
      setLoading(false);
    });
  }, []);

  const handleSave = async (p: Project) => {
    try {
      const existingIdx = projects.findIndex((proj) => proj.id === (editId ?? p.id));
      const sortOrder = existingIdx >= 0 ? existingIdx : projects.length;
      await upsertProject(p, sortOrder);
      const updated = await fetchProjects();
      setProjects(updated);
      setShowForm(false);
      setEditId(null);
    } catch (err) {
      alert(err instanceof Error ? `Gagal menyimpan project: ${err.message}` : 'Gagal menyimpan project.');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteProject(deleteId);
      const updated = await fetchProjects();
      setProjects(updated);
      setDeleteId(null);
    } catch (err) {
      alert(err instanceof Error ? `Gagal menghapus project: ${err.message}` : 'Gagal menghapus project.');
    }
  };

  const editProject = projects.find((p) => p.id === editId);
  const projectToDelete = projects.find((p) => p.id === deleteId);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Projects</h2>
          <p className="text-sm text-white/40 mt-1">{loading ? 'Memuat data...' : `${projects.length} project terdaftar`}</p>
        </div>
        <button
          onClick={() => { setEditId(null); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-bold transition-all"
          style={{ background: 'linear-gradient(135deg, #6d28d9, #7c3aed)' }}
        >
          <Plus size={16} />
          Tambah Project
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {projects.map((p) => (
          <ProjectCard
            key={p.id}
            project={p}
            onEdit={() => { setEditId(p.id); setShowForm(true); }}
            onDelete={() => setDeleteId(p.id)}
          />
        ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-24 text-white/20">
          <p className="text-lg">Belum ada project.</p>
          <p className="text-sm mt-1">Klik "Tambah Project" untuk menambahkan.</p>
        </div>
      )}

      {showForm && (
        <ProjectForm
          initial={editProject}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditId(null); }}
        />
      )}
      {deleteId && (
        <DeleteModal
          title={projectToDelete?.title ?? ''}
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
};

export default AdminProjects;
