# Fungsi Button "Labels" 

## 📌 Apa itu Button Labels?

Button **"Labels"** adalah tab di web aplikasi yang menampilkan **daftar semua penyakit tanaman yang bisa dideteksi sistem**.

---

## 🎯 Fungsi Utama

### 1. **Menampilkan Daftar Penyakit**
   Ketika Anda klik button "Labels", sistem akan:
   - Mengambil data dari file `/labels/labels-detailed.json`
   - Menampilkan semua penyakit yang dapat diidentifikasi
   - Menampilkan dalam format grid yang rapi

### 2. **Referensi Cepat**
   Anda bisa melihat dengan cepat:
   - Nama penyakit dalam bahasa Indonesia
   - Semua kategori yang tersedia

---

## 🔍 Cara Kerjanya (Technical Flow)

```
User klik "Labels" button
         ↓
labelsTabBtn.addEventListener('click') 
         ↓
switchTab('labels', labelsTabBtn)
         ↓
loadLabels() function dijalankan
         ↓
fetch('/labels') - Request ke API server
         ↓
Server mengirim data dari labels-detailed.json
         ↓
Frontend render data dalam format grid
         ↓
Tampilkan daftar penyakit kepada user
```

---

## 📱 Apa yang Ditampilkan?

Saat klik "Labels", Anda akan melihat:

```
┌─────────────────────────────────────┐
│  [Predict] [History] [Labels] ✓     │
├─────────────────────────────────────┤
│                                     │
│  ┌──────────┐  ┌──────────┐        │
│  │  Sehat   │  │Karat Daun│        │
│  └──────────┘  └──────────┘        │
│                                     │
│  ┌──────────┐  ┌──────────┐        │
│  │Hawar Awal│  │Hawar Akhir│       │
│  └──────────┘  └──────────┘        │
│                                     │
│  ┌──────────┐  ┌──────────┐        │
│  │Embun Tepung│ │Bercak Daun│      │
│  └──────────┘  └──────────┘        │
│                                     │
└─────────────────────────────────────┘
```

---

## 💡 Kegunaan Praktis

### ✅ Untuk Pengguna:
1. **Edukasi** - Mengetahui penyakit apa saja yang bisa terdeteksi
2. **Referensi** - Melihat kemungkinan hasil sebelum upload gambar
3. **Pembelajaran** - Memahami berbagai jenis penyakit tanaman

### ✅ Untuk Developer:
1. **Konfigurasi** - Mengedit daftar penyakit di `labels-detailed.json`
2. **Integrasi** - Data labels otomatis ditampilkan di web
3. **Skalabilitas** - Mudah menambah penyakit baru

---

## 🔧 Kode yang Berkaitan

### Button HTML:
```html
<button class="tab-btn" id="labelsTabBtn">Labels</button>
```

### Event Listener JavaScript:
```javascript
const labelsTabBtn = document.getElementById('labelsTabBtn');
labelsTabBtn.addEventListener('click', () => switchTab('labels', labelsTabBtn));
```

### Load Labels Function:
```javascript
async function loadLabels() {
    const container = document.getElementById('labelsContainer');
    const response = await fetch('/labels');
    const result = await response.json();
    
    // Render data ke halaman
    container.innerHTML = result.data.map(label => `
        <div>${label.displayName}</div>
    `).join('');
}
```

### API Route:
```
GET /labels → Kembalikan data dari labels-detailed.json
```

---

## 🎨 Fitur Tambahan yang Bisa Ditambahkan

Nantinya bisa dikembangkan menjadi:
- ✨ Klik label untuk melihat detail penyakit
- ✨ Search/filter penyakit
- ✨ Gambar ilustrasi untuk setiap penyakit
- ✨ Info tentang frekuensi penyakit
- ✨ Rating keparahan penyakit

---

**Kesimpulannya:** Button "Labels" adalah fitur informasi yang membantu pengguna memahami semua penyakit yang dapat dideteksi oleh sistem! 🌿
