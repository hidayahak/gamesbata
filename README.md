# 🧱 Bina Dinding Bata — English, Flemish & Head Bond

Permainan pembelajaran interaktif dalam **Bahasa Melayu** di mana pemain menyusun bata untuk membina dinding mengikut corak ikatan bata yang betul:

- **Ikatan Inggeris (English Bond)** — lapisan *stretcher* berganti dengan lapisan *header*
- **Ikatan Flemish (Flemish Bond)** — *stretcher* dan *header* berselang-seli dalam setiap lapisan
- **Ikatan Kepala (Head / Header Bond)** — semua bata sebagai *header*, lapisan genap dianjak ½ bata

> **Repo: [github.com/hidayahak/gamesbata](https://github.com/hidayahak/gamesbata)**
> **Permainan: [hidayahak.github.io/gamesbata](https://hidayahak.github.io/gamesbata/)**

## 🎮 Cara Bermain

1. Pilih jenis ikatan (English, Flemish atau Head Bond).
2. Pilih bata di dulang: **Bata Penjang (S)**, **Bata Kepala (H)** atau **Separuh Bata (½)**.
3. Klik — atau seret — pada slot kosong di lapisan semasa (bina dari bawah ke atas, 5 lapisan).
4. Siapkan semua lapisan tanpa menyelaraskan sendi menegak!

### Ciri-ciri

- 🗂️ Panduan corak langsung — gambar rajah penuh & lapisan semasa disorot
- 🏆 Markah + bonus lapisan/rentetan/masa, penilaian bintang 1–3 dengan konfeti
- 📚 Mod Latihan & Mod Cabaran (Cabaran menyembunyikan panduan, penalti lebih tinggi)
- 🔊 Kesan bunyi (boleh dimatikan) · ⌨️ Pintasan `1` `2` `3`, `H`, `Backspace`
- 📱 Responsif untuk telefon, tablet & komputer · 🔗 Butang Kongsi (WhatsApp/Telegram/Facebook)

## 🚀 Mula Semula dengan Repo Kosong

Repo `gamesbata` kini **kosong**. Projek ini telah disediakan dengan commit pertama yang lengkap — termasuk folder `.github/workflows/deploy.yml`, `.gitignore` dan `.nvmrc`.

> ⚠️ **Penting:** folder & fail berawalan titik (`.github`, `.gitignore`, `.nvmrc`) **tidak boleh tertinggal**. Inilah sebab cara Git (`git push`) disyorkan berbanding drag-&-drop di laman web GitHub, yang sering melangkau fail titik.

### Langkah 1 — Push kod ke repo kosong

Muat turun projek ini sebagai ZIP dan ekstrak. Jika folder `.git` disertakan, remote sudah ditetapkan kepada `https://github.com/hidayahak/gamesbata.git` — buka terminal dalam folder projek dan jalankan:

```bash
git push -u origin main
```

(Log masuk GitHub apabila diminta.)

Jika folder `.git` **tiada** dalam ZIP, jalankan ini sekali sahaja:

```bash
git init -b main
git add .
git commit -m "Permainan Bina Dinding Bata v1.0"
git remote add origin https://github.com/hidayahak/gamesbata.git
git push -u origin main
```

### Langkah 2 — Aktifkan GitHub Pages

Dalam repo [github.com/hidayahak/gamesbata](https://github.com/hidayahak/gamesbata):

**Settings → Pages → Build and deployment → Source → pilih `GitHub Actions`**

### Langkah 3 — Tunggu & buka permainan

1. Buka tab **Actions** — workflow *Deploy to GitHub Pages* akan berjalan sendiri sebaik sahaja kod di-push.
2. Tunggu sehingga bertanda ✔ hijau (±1–2 minit).
3. Buka **[https://hidayahak.github.io/gamesbata/](https://hidayahak.github.io/gamesbata/)** 🎉

### Alternatif — GitHub Desktop

Buka **GitHub Desktop → File → Add Local Repository** → pilih folder projek → **Publish repository**, kemudian ikut Langkah 2–3 di atas.

### Alternatif — Upload melalui laman web (tanpa Git)

1. Dalam repo kosong, klik **Add file → Upload files** dan muat naik semua fail/folder projek (`src/`, `public/`, `index.html`, `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `README.md`).
2. Fail titik perlu dibuat berasingan: **Add file → Create new file** → nama `.github/workflows/deploy.yml` → salin kandungan fail tersebut daripada folder projek anda → **Commit changes**. (Ulang untuk `.gitignore` jika mahu.)
3. Ikut Langkah 2–3 di atas.

## 🔄 Kemas Kini Selepas Itu

```bash
git add .
git commit -m "Kemas kini permainan"
git push
```

GitHub Actions akan membina dan menerbitkan semula secara automatik.

## 💻 Jalankan Secara Tempatan

Prasyarat: [Node.js](https://nodejs.org) versi 18+.

```bash
npm install     # pasang kebergantungan (sekali sahaja)
npm run dev     # pembangunan di http://localhost:5173
npm run build   # bina versi produksi ke folder dist/
npm run preview # pratonton versi produksi
```

## 🛠️ Teknologi

React + TypeScript · Vite (`viteSingleFile` — semua aset dalam satu `index.html`) · Tailwind CSS · Framer Motion · Lucide Icons

## 📁 Struktur Projek

```
.
├── .github/workflows/deploy.yml   # Auto-deploy ke GitHub Pages
├── public/favicon.svg
├── src/
│   ├── App.tsx                    # Permainan utama
│   ├── components/brick-ui.tsx    # Visual bata & gambar rajah
│   ├── lib/bonds.ts               # Logik corak English / Flemish / Head Bond
│   ├── lib/sound.ts               # Kesan bunyi Web Audio
│   ├── index.css
│   └── main.tsx
├── index.html · package.json · vite.config.ts · tsconfig.json
```

## 📖 Tentang Corak Ikatan

| Ikatan | Ciri Utama | Kegunaan |
|---|---|---|
| **English Bond** | Lapisan stretcher berganti lapisan header; paling kuat | Dinding utama & galas beban |
| **Flemish Bond** | S–H–S–H berselang-seli; header atas di tengah stretcher bawah | Fasad & dinding hiasan |
| **Head Bond** | Semua header; lapisan genap dianjak ½ bata | Dinding melengkung, pembetung & lengkungan |

---

Bina dari lapisan bawah, anjakkan sendi, dinding kekal kuat. 🧱
