# 🧱 Bina Dinding Bata — English, Flemish & Head Bond

Permainan pembelajaran interaktif dalam **Bahasa Melayu** di mana pemain menyusun bata untuk membina dinding mengikut corak ikatan bata yang betul:

- **Ikatan Inggeris (English Bond)** — lapisan *stretcher* berganti dengan lapisan *header*
- **Ikatan Flemish (Flemish Bond)** — *stretcher* dan *header* berselang-seli dalam setiap lapisan
- **Ikatan Kepala (Head / Header Bond)** — semua bata sebagai *header*, lapisan genap dianjak ½ bata

## 🎮 Cara Bermain

1. Pilih jenis ikatan (English, Flemish atau Head Bond).
2. Pilih bata di dulang: **Bata Penjang (S)**, **Bata Kepala (H)** atau **Separuh Bata (½)**.
3. Klik — atau seret — pada slot kosong di lapisan semasa (bina dari bawah ke atas, 5 lapisan).
4. Siapkan semua lapisan tanpa menyelaraskan sendi menegak!

### Ciri-ciri Permainan

- 🗂️ **Panduan corak langsung** — gambar rajah penuh, susunan setiap lapisan dan lapisan semasa disorot
- 🏆 **Sistem markah** — mata mengikut jenis bata, bonus siap lapisan, bonus rentetan, bonus masa
- ⭐ **Penilaian bintang 1–3** dengan konfeti bila dinding siap (rekod disimpan dalam pelayar)
- 📚 **Mod Latihan & Mod Cabaran** — Cabaran menyembunyikan panduan dan mengenakan penalti lebih tinggi
- 🔊 **Kesan bunyi** bata diletak / salah / siap (boleh dimatikan)
- ⌨️ **Pintasan papan kekunci** — `1` `2` `3` tukar bata, `H` petunjuk, `Backspace` buang bata terakhir
- 📱 **Responsif** — berfungsi pada telefon, tablet dan komputer
- 🔗 **Butang Kongsi** — salin pautan atau kongsi ke WhatsApp / Telegram / Facebook

## 🚀 Cara Masukkan ke GitHub & Terbitkan (GitHub Pages)

Permainan ini telah disediakan dengan fail auto-deploy `.github/workflows/deploy.yml`.
Setiap kali anda *push* kod ke branch `main`, GitHub akan membina dan menerbitkan permainan secara automatik.

### Cara A — Guna Git (paling mudah, disyorkan)

1. Di [github.com](https://github.com), klik **New repository**, beri nama (contoh: `bina-dinding-bata`), kemudian **Create repository**. Jangan tanda apa-apa kotak tambahan.
2. Dalam folder projek ini, jalankan arahan berikut (gantikan `NAMA_PENGGUNA` dengan nama pengguna GitHub anda):

```bash
git init
git add .
git commit -m "Permainan Bina Dinding Bata v1.0"
git branch -M main
git remote add origin https://github.com/NAMA_PENGGUNA/bina-dinding-bata.git
git push -u origin main
```

3. Dalam repo di GitHub, pergi ke **Settings → Pages**.
4. Pada bahagian **Build and deployment → Source**, pilih **GitHub Actions**.
5. Tunggu ±1–2 minit dan semak tab **Actions** — proses *Deploy to GitHub Pages* mesti bertanda ✔ hijau.
6. Permainan anda kini boleh dibuka pada:

```
https://NAMA_PENGGUNA.github.io/bina-dinding-bata/
```

### Cara B — Guna GitHub Desktop

1. Buka **GitHub Desktop** → **File → Add Local Repository** → pilih folder projek ini → **Publish repository**.
2. Kemudian ikut langkah 3–6 di Cara A untuk mengaktifkan GitHub Pages.

### Cara C — Muat naik fail melalui laman web (paling pantas, tanpa Git)

Sesuai jika anda hanya mahu permainan berfungsi tanpa kod sumber:

1. Dalam komputer anda, jalankan `npm run build` — satu fail **`dist/index.html`** akan dihasilkan (semua kod ada dalam fail ini).
2. Cipta repo baharu di GitHub, kemudian **Add file → Upload files** dan muat naik fail `index.html` tersebut sahaja (tukar nama fail kepada `index.html`).
3. Pergi ke **Settings → Pages → Source: Deploy from a branch → Branch: main / (root)** → **Save**.
4. Tunggu ±1 minit, permainan akan dibuka pada `https://NAMA_PENGGUNA.github.io/NAMA_REPO/`.

> ⚠️ Nota Cara C: jika anda ubah permainan, anda perlu bina semula dan muat naik semula fail tersebut. Cara A/B lebih baik kerana deployment adalah automatik.

### Kemas kini permainan selepas itu

```bash
git add .
git commit -m "Kemas kini permainan"
git push
```

GitHub Actions akan membina dan menerbitkan semula secara automatik. Tiada langkah tambahan diperlukan.

## 💻 Jalankan Secara Tempatan (Local)

Prasyarat: [Node.js](https://nodejs.org) versi 18 atau lebih baharu.

```bash
npm install     # pasang semua kebergantungan (sekali sahaja)
npm run dev     # jalankan mod pembangunan di http://localhost:5173
npm run build   # bina versi produksi ke dalam folder dist/
npm run preview # pratonton versi produksi secara tempatan
```

## 🛠️ Teknologi

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vitejs.dev) (dengan `viteSingleFile` — semua aset dimampatkan ke dalam satu `index.html`)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/) (animasi)
- [Lucide](https://lucide.dev) (ikon)

## 📁 Struktur Projek

```
.
├── .github/workflows/deploy.yml   # Auto-deploy ke GitHub Pages
├── public/favicon.svg             # Ikon bata untuk tab pelayar
├── src/
│   ├── App.tsx                    # Permainan utama
│   ├── components/brick-ui.tsx    # Komponen visual bata & gambar rajah
│   ├── lib/
│   │   ├── bonds.ts               # Logik corak English / Flemish / Head Bond
│   │   └── sound.ts               # Kesan bunyi Web Audio
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## 📖 Tentang Corak Ikatan

| Ikatan | Ciri Utama | Kegunaan |
|---|---|---|
| **English Bond** | Lapisan stretcher berganti lapisan header; paling kuat | Dinding utama & galas beban |
| **Flemish Bond** | S–H–S–H berselang-seli; header atas di tengah stretcher bawah | Fasad & dinding hiasan |
| **Head Bond** | Semua header; lapisan genap dianjak ½ bata | Dinding melengkung, pembetung & lengkungan |

---

Dibina sebagai alat pembelajaran — bina dari lapisan bawah, anjakkan sendi, dinding kekal kuat. 🧱
