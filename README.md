# Plant Disease Diagnosis (Node.js + Express + SQLite)

Web backend untuk diagnosa penyakit tanaman berbasis gambar daun, menggunakan Express.js, SQLite, dan model AI (ONNX/TensorFlow). Dioptimalkan untuk Laragon Windows dengan Node.js v20.19.6 & npm 10.8.2.

## Struktur Project

```
plant-disease-diagnosis/
├── server.js                 # Entry point Express
├── package.json              # Dependencies
├── .env.example              # Environment vars template
├── config/
│   └── database.js           # SQLite connection (better-sqlite3)
├── db/
│   └── migrate.js            # Create tables on startup
├── routes/
│   ├── predict.js            # POST /predict (upload & predict)
│   ├── history.js            # GET/DELETE /history endpoints
│   └── labels.js             # GET /labels (class mapping)
├── controllers/
│   ├── predictController.js  # Handle predict request
│   └── historyController.js  # Handle history CRUD
├── services/
│   ├── predictService.js     # AI inference logic
│   ├── modelLoader.js        # Load ONNX/TF models
│   └── dbService.js          # DB initialization
├── models/
│   ├── historyModel.js       # SQLite query wrappers
│   ├── model.onnx            # (place your ONNX model here)
│   ├── tfjs_model/           # (place TF LayersModel here)
│   └── labels.json           # Class ID → name & solution
├── uploads/                  # Uploaded images directory (auto-created)
├── data/
│   └── db.sqlite             # SQLite database file (auto-created)
├── API-TESTING.md            # Complete endpoint testing guide
└── README.md                 # This file
```

## Instalasi (Laragon + Windows)

### 1. Setup Project
```powershell
cd "C:\laragon\www\bu nuraini"
npm install
```

### 2. Buat File `.env` (Optional - gunakan defaults jika tidak ada)
```powershell
# Copy dari .env.example
copy .env.example .env

# Edit .env sesuai kebutuhan (atau biarkan default)
# - PORT=3000
# - DATABASE_PATH=./data/db.sqlite
# - UPLOAD_DIR=./uploads
# - MODEL_DIR=./models
# - LABELS_PATH=./labels/labels.json
# - USE_ONNX=true
```

### 3. Jalankan Server
```powershell
npm start
```

Output:
```
Migration finished: table `history` ready
Server running on http://localhost:3000
```

Server siap di `http://localhost:3000`

## API Endpoints

### POST /predict
Upload gambar untuk prediksi penyakit.

**Request:**
```powershell
curl.exe -X POST -F "image=@test-image.png" http://localhost:3000/predict
```

**Response:**
```json
{
  "success": true,
  "data": {
    "disease": "healthy",
    "confidence": 0.95,
    "solution": "No action needed",
    "image_url": "/uploads/1765383737284-uuid.png"
  }
}
```

### GET /labels
Ambil mapping kelas → nama penyakit & solusi.

```powershell
curl.exe http://localhost:3000/labels
```

**Response:**
```json
{
  "success": true,
  "data": {
    "classes": [
      {"id": 0, "name": "Healthy", "solution": "Tanaman sehat..."},
      {"id": 1, "name": "Leaf Blight", "solution": "Buang daun..."},
      {"id": 2, "name": "Powdery Mildew", "solution": "Semprot..."}
    ]
  }
}
```

### GET /history
Semua history prediksi (reverse chronological).

```powershell
curl.exe http://localhost:3000/history
```

### GET /history/paginated
History dengan pagination.

```powershell
curl.exe "http://localhost:3000/history/paginated?limit=5&offset=0"
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "limit": 5,
    "offset": 0,
    "total": 1,
    "pages": 1
  }
}
```

### DELETE /history/:id
Hapus record by ID.

```powershell
curl.exe -X DELETE http://localhost:3000/history/1
```

### DELETE /history
Hapus seluruh history.

```powershell
curl.exe -X DELETE http://localhost:3000/history
```

---

## Model Setup

Saat ini, server menggunakan **dummy predictor** (selalu return "healthy" dengan confidence 0.95) karena tidak ada model.

### Untuk menggunakan ONNX Model

1. Tempatkan file `model.onnx` di folder `models/`
2. Set di `.env`:
   ```
   USE_ONNX=true
   ```
3. **Penting:** Sesuaikan input/output names di `services/predictService.js` → `predictOnnx()` function:
   - Ganti `'input'` dengan nama input tensor model Anda
   - Ganti output name jika berbeda dari default
   - Sesuaikan preprocessing (resize, normalization) dengan model

Contoh ONNX template di `predictService.js` sudah include:
- Resize gambar ke 224x224 dengan `sharp`
- Normalize RGB values ke [0,1]
- Convert HWC → CHW format (standar ONNX)
- Softmax output → argMax untuk mendapat predicted class

### Untuk menggunakan TensorFlow LayersModel

1. Tempatkan folder model TFJS (berisi `model.json` + `weights.bin`) di `models/tfjs_model/`
2. Set di `.env`:
   ```
   USE_ONNX=false
   ```
3. Sesuaikan preprocessing di `services/predictService.js` → `predictTf()` function

---

## SQLite & History

Database otomatis dibuat di `data/db.sqlite` saat server start (migration di `db/migrate.js`).

**Table structure:**
```sql
CREATE TABLE history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  disease TEXT NOT NULL,
  confidence REAL NOT NULL,
  solution TEXT,
  image_path TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

Setiap prediksi otomatis tersimpan ke tabel ini.

---

## Label Mapping

File `labels/labels.json` berisi mapping class ID → nama penyakit & solusi.

```json
{
  "classes": [
    {"id": 0, "name": "Healthy", "solution": "..."},
    {"id": 1, "name": "Leaf Blight", "solution": "..."},
    {"id": 2, "name": "Powdery Mildew", "solution": "..."}
  ]
}
```

Prediksi otomatis match output model (class index) ke label mapping untuk mengembalikan nama penyakit yang readable.

---

## Konfigurasi & Environment

File `.env.example` berisi contoh setting. Copy & edit sesuai kebutuhan:

```env
PORT=3000                          # Port server
DATABASE_PATH=./data/db.sqlite     # Path SQLite DB
UPLOAD_DIR=./uploads               # Folder upload gambar
MODEL_DIR=./models                 # Folder model files
LABELS_PATH=./labels/labels.json   # Path labels mapping
USE_ONNX=true                      # Use ONNX (true) atau TF (false)
```

---

## Testing

Baca `API-TESTING.md` untuk contoh lengkap curl commands & testing flow.

Contoh cepat:
```powershell
# 1. Check labels
curl.exe http://localhost:3000/labels

# 2. Upload test image
curl.exe -X POST -F "image=@test-image.png" http://localhost:3000/predict

# 3. View history
curl.exe http://localhost:3000/history

# 4. Paginated history
curl.exe "http://localhost:3000/history/paginated?limit=5&offset=0"

# 5. Delete record
curl.exe -X DELETE http://localhost:3000/history/1

# 6. Clear all
curl.exe -X DELETE http://localhost:3000/history
```

---

## Optimasi Performa

1. **Model Loading**
   - Model dimuat sekali (di memory) saat server start, reuse untuk setiap request → fast inference
   - `services/predictService.js` handle preload model

2. **Image Processing**
   - `sharp` library: cepat resize & format conversion (native bindings)
   - Preprocessing dilakukan pre-inference (resize 224x224, normalize RGB)

3. **Database**
   - `better-sqlite3`: synchronous, fast untuk app lokal (≤10K requests/detik per CPU core)
   - Untuk high traffic, pertimbangkan async query queue atau external DB (PostgreSQL)

4. **Inference**
   - ONNX Runtime: CPU-optimized untuk x86/x64 Windows
   - Untuk GPU inference, use `onnxruntime-node` dengan GPU provider (CUDA/TensorRT)
   - TensorFlow.js + `@tensorflow/tfjs-node` juga support GPU

5. **Caching (Opsional)**
   - Hash gambar → cache hasil prediksi untuk menghindari inference identik
   - Implementasi: tambahkan `crypto.createHash('md5')` untuk image fingerprint

---

## Deploy ke Cloud (Render / Railway)

### Render.com

1. Push repo ke GitHub
2. Di Render, buat "New Web Service"
3. Connect GitHub repo
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Environment Variables:
   ```
   PORT=3000
   DATABASE_PATH=/var/data/db.sqlite  (gunakan persistent disk)
   UPLOAD_DIR=/var/data/uploads        (gunakan persistent disk)
   USE_ONNX=true
   ```
7. Attach Persistent Disk (`/var/data`) untuk menyimpan DB & uploads

### Railway.app

1. Push repo ke GitHub
2. Di Railway, import repo
3. Railway otomatis detect Node.js project
4. Set `start` script di `package.json` (sudah ada: `node server.js`)
5. Environment Variables: same as Render
6. Deploy

**Note:** Ephemeral filesystem di cloud → files deleted saat restart. Gunakan persistent storage (disk/S3) untuk production.

---

## Development

### Dev Mode (dengan auto-reload)

```powershell
npm run dev
# Memerlukan nodemon: npm install --save-dev nodemon
```

### Debugging

```powershell
node --inspect server.js
# Buka DevTools di `chrome://inspect` untuk debug
```

---

## Troubleshooting

### Port 3000 sudah dipakai
```powershell
# Cari proses
netstat -ano | findstr :3000

# Hentikan proses
taskkill /PID <pid> /F

# Atau gunakan port lain
$env:PORT=4000; npm start
```

### SQLite error
Database file akan otomatis dibuat di `data/db.sqlite`. Jika ada error:
```powershell
# Delete DB & recreate
rm data/db.sqlite
npm start
```

### Model tidak ditemukan
Jika tidak ada `model.onnx` atau `tfjs_model/`, server akan gunakan dummy predictor (aman untuk testing).

---

## Best Practices (Kode)

- **Routes** (`routes/`) → Hanya endpoint definition
- **Controllers** (`controllers/`) → Handle request/response logic
- **Services** (`services/`) → Business logic (predict, DB init, model load)
- **Models** (`models/`) → Database query wrappers (tidak untuk ML models!)
- **Config** (`config/`) → Konfigurasi aplikasi (DB connection, env vars)

---

## Dependencies

- **express** (4.18.2): Web framework
- **better-sqlite3** (8.4.0): SQLite3 database (sync, fast)
- **multer** (1.4.5): File upload middleware
- **onnxruntime-node** (1.15.0): ONNX model inference (opsi ONNX)
- **@tensorflow/tfjs-node** (5.3.0): TensorFlow.js dengan Node bindings (opsi TF)
- **sharp** (0.32.5): Image resize/process (native, cepat)
- **helmet** (7.0.0): Security headers
- **dotenv** (16.3.1): Environment variables
- **uuid** (9.0.0): Generate unique filenames
- **nodemon** (2.0.22): Dev auto-reload

---

## License

MIT

---

## Support & Notes

Untuk detail testing setiap endpoint, baca `API-TESTING.md`.

Jika menggunakan model asli, sesuaikan:
1. Input tensor name & shape di `predictOnnx()` / `predictTf()`
2. Output tensor name & postprocessing (softmax, argmax)
3. Labels mapping di `labels/labels.json`
4. Image preprocessing (resize, normalization, format)
