import './style.css';

// 1. Primitive types (string, number, boolean)
const appName: string = import.meta.env.VITE_APP_NAME || 'Manajemen Tugas Kuliah';
const appVersion: string = import.meta.env.VITE_APP_VERSION || '1.0.0';
const maxJudulLength: number = 100;
let isEditing: boolean = false;
let editingId: number | null = null;

// 2. Type alias & Union type
type StatusTugas = 'Belum Selesai' | 'Selesai';
type FilterStatus = 'Semua' | StatusTugas;

// 3. Interface
interface TugasKuliah {
  id: number;
  judul: string;
  mataKuliah: string;
  deadline: string;
  status: StatusTugas;
  selesai: boolean;
}

// 4. Generics sederhana
function filterData<T>(items: T[], kriteria: (item: T) => boolean): T[] {
  return items.filter(kriteria);
}

// 5. Array & penyimpanan lokal
const STORAGE_KEY = 'daftar_tugas_kuliah_rasky';

const defaultTugas: TugasKuliah[] = [
  {
    id: 1,
    judul: 'Tugas Pertemuan 6: Git, npm, TypeScript, dan Vite',
    mataKuliah: 'Pengembangan Aplikasi Web',
    deadline: '2026-11-30',
    status: 'Belum Selesai',
    selesai: false,
  },
  {
    id: 2,
    judul: 'Perancangan Basis Data dan Normalisasi',
    mataKuliah: 'Sistem Basis Data',
    deadline: '2026-12-03',
    status: 'Selesai',
    selesai: true,
  },
];

function loadTugas(): TugasKuliah[] {
  const tersimpan = localStorage.getItem(STORAGE_KEY);
  if (!tersimpan) return [...defaultTugas];
  try {
    return JSON.parse(tersimpan) as TugasKuliah[];
  } catch {
    return [...defaultTugas];
  }
}

let daftarTugas: TugasKuliah[] = loadTugas();
let filterAktif: FilterStatus = 'Semua';

function saveTugas(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarTugas));
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function renderApp(): void {
  const app = document.querySelector<HTMLDivElement>('#app');
  if (!app) return;

  const tugasTampil: TugasKuliah[] =
    filterAktif === 'Semua'
      ? daftarTugas
      : filterData<TugasKuliah>(daftarTugas, (t) => t.status === filterAktif);

  const totalSelesai = filterData<TugasKuliah>(daftarTugas, (t) => t.selesai).length;
  const tugasSedangDiedit = isEditing
    ? daftarTugas.find((t) => t.id === editingId)
    : undefined;

  app.innerHTML = `
    <main class="container">
      <header class="header">
        <div>
          <h1>${escapeHtml(appName)}</h1>
          <p class="subtitle">Rasky Athoillah Sudiyana Putra (1247050009)</p>
        </div>
        <span class="badge-version">v${escapeHtml(appVersion)}</span>
      </header>

      <section class="card form-card">
        <h2>${isEditing ? 'Edit Tugas Kuliah' : 'Tambah Tugas Baru'}</h2>
        <form id="tugas-form">
          <div class="form-grid">
            <div class="form-group">
              <label for="judul">Judul Tugas</label>
              <input
                type="text"
                id="judul"
                maxlength="${maxJudulLength}"
                placeholder="Contoh: Membuat REST API dengan Express"
                value="${tugasSedangDiedit ? escapeHtml(tugasSedangDiedit.judul) : ''}"
                required
              />
            </div>
            <div class="form-group">
              <label for="mata-kuliah">Mata Kuliah</label>
              <input
                type="text"
                id="mata-kuliah"
                placeholder="Contoh: Pengembangan Aplikasi Web"
                value="${tugasSedangDiedit ? escapeHtml(tugasSedangDiedit.mataKuliah) : ''}"
                required
              />
            </div>
            <div class="form-group">
              <label for="deadline">Deadline</label>
              <input
                type="date"
                id="deadline"
                value="${tugasSedangDiedit ? tugasSedangDiedit.deadline : ''}"
                required
              />
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">
              ${isEditing ? 'Simpan Perubahan' : '+ Tambah Tugas'}
            </button>
            ${
              isEditing
                ? '<button type="button" id="btn-batal" class="btn btn-secondary">Batal</button>'
                : ''
            }
          </div>
        </form>
      </section>

      <section class="toolbar">
        <div class="filter-group">
          ${(['Semua', 'Belum Selesai', 'Selesai'] as FilterStatus[])
            .map(
              (status) => `
              <button
                type="button"
                class="btn-filter ${filterAktif === status ? 'active' : ''}"
                data-filter="${status}"
              >
                ${status}
              </button>
            `
            )
            .join('')}
        </div>
        <p class="counter">Selesai: <strong>${totalSelesai}</strong> / ${daftarTugas.length}</p>
      </section>

      <section class="task-list">
        ${
          tugasTampil.length === 0
            ? '<p class="empty-state">Tidak ada tugas pada kategori ini.</p>'
            : tugasTampil
                .map(
                  (tugas) => `
                  <article class="card task-item ${tugas.selesai ? 'done' : ''}">
                    <div class="task-info">
                      <div class="task-top">
                        <span class="status-pill ${tugas.selesai ? 'status-done' : 'status-pending'}">
                          ${tugas.status}
                        </span>
                        <span class="deadline">Deadline: ${escapeHtml(tugas.deadline)}</span>
                      </div>
                      <h3>${escapeHtml(tugas.judul)}</h3>
                      <p class="matkul">${escapeHtml(tugas.mataKuliah)}</p>
                    </div>
                    <div class="task-actions">
                      <button type="button" class="btn btn-toggle" data-toggle="${tugas.id}">
                        ${tugas.selesai ? 'Tandai Belum' : 'Tandai Selesai'}
                      </button>
                      <button type="button" class="btn btn-edit" data-edit="${tugas.id}">
                        Edit
                      </button>
                      <button type="button" class="btn btn-delete" data-delete="${tugas.id}">
                        Hapus
                      </button>
                    </div>
                  </article>
                `
                )
                .join('')
        }
      </section>
    </main>
  `;

  pasangEventListeners();
}

function pasangEventListeners(): void {
  const form = document.querySelector<HTMLFormElement>('#tugas-form');
  form?.addEventListener('submit', (e: Event) => {
    e.preventDefault();
    const judulInput = document.querySelector<HTMLInputElement>('#judul');
    const matkulInput = document.querySelector<HTMLInputElement>('#mata-kuliah');
    const deadlineInput = document.querySelector<HTMLInputElement>('#deadline');

    if (!judulInput || !matkulInput || !deadlineInput) return;

    const judul = judulInput.value.trim();
    const mataKuliah = matkulInput.value.trim();
    const deadline = deadlineInput.value;

    if (!judul || !mataKuliah || !deadline) return;

    if (isEditing && editingId !== null) {
      daftarTugas = daftarTugas.map((t) =>
        t.id === editingId ? { ...t, judul, mataKuliah, deadline } : t
      );
      isEditing = false;
      editingId = null;
    } else {
      const tugasBaru: TugasKuliah = {
        id: Date.now(),
        judul,
        mataKuliah,
        deadline,
        status: 'Belum Selesai',
        selesai: false,
      };
      daftarTugas = [tugasBaru, ...daftarTugas];
    }

    saveTugas();
    renderApp();
  });

  document.querySelector<HTMLButtonElement>('#btn-batal')?.addEventListener('click', () => {
    isEditing = false;
    editingId = null;
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterAktif = (btn.dataset.filter as FilterStatus) || 'Semua';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.toggle);
      daftarTugas = daftarTugas.map((t) => {
        if (t.id !== id) return t;
        const selesaiBaru = !t.selesai;
        return {
          ...t,
          selesai: selesaiBaru,
          status: selesaiBaru ? 'Selesai' : 'Belum Selesai',
        };
      });
      saveTugas();
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.edit);
      isEditing = true;
      editingId = id;
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.delete);
      daftarTugas = filterData<TugasKuliah>(daftarTugas, (t) => t.id !== id);
      if (editingId === id) {
        isEditing = false;
        editingId = null;
      }
      saveTugas();
      renderApp();
    });
  });
}

renderApp();