# API Testing Guide

## Server Status
Start server:
```powershell
cd "C:\laragon\www\bu nuraini"
npm start
```

Server akan berjalan di `http://localhost:3000`

## Endpoints

### 1. POST /predict (Upload & Predict)
Upload gambar untuk prediksi penyakit.

**Request:**
```powershell
curl.exe -X POST -F "image=@test-image.png" http://localhost:3000/predict
```

**Response JSON:**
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

---

### 2. GET /labels
Ambil mapping label (id → name, solution).

**Request:**
```powershell
Invoke-WebRequest -Uri http://localhost:3000/labels -UseBasicParsing | Select-Object -ExpandProperty Content
```

**Response JSON:**
```json
{
  "success": true,
  "data": {
    "classes": [
      {
        "id": 0,
        "name": "Healthy",
        "solution": "Tanaman sehat. Tidak perlu tindakan khusus."
      },
      {
        "id": 1,
        "name": "Leaf Blight",
        "solution": "Buang daun yang terinfeksi. Gunakan fungisida sesuai label."
      },
      {
        "id": 2,
        "name": "Powdery Mildew",
        "solution": "Semprot dengan larutan baking soda atau fungisida khusus."
      }
    ]
  }
}
```

---

### 3. GET /history (All History)
Ambil semua history prediksi (reverse chronological order).

**Request:**
```powershell
Invoke-WebRequest -Uri http://localhost:3000/history -UseBasicParsing | Select-Object -ExpandProperty Content
```

**Response JSON:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "disease": "healthy",
      "confidence": 0.95,
      "solution": "No action needed",
      "image_path": "uploads\\1765383737284-uuid.png",
      "created_at": "2025-12-10 16:22:17"
    }
  ]
}
```

---

### 4. GET /history/paginated (Paginated History)
Ambil history dengan pagination (limit, offset).

**Request:**
```powershell
# Ambil 10 record pertama (default)
Invoke-WebRequest -Uri http://localhost:3000/history/paginated -UseBasicParsing | Select-Object -ExpandProperty Content

# Ambil 5 record, skip 0
Invoke-WebRequest -Uri "http://localhost:3000/history/paginated?limit=5&offset=0" -UseBasicParsing | Select-Object -ExpandProperty Content

# Ambil 5 record, skip 5
Invoke-WebRequest -Uri "http://localhost:3000/history/paginated?limit=5&offset=5" -UseBasicParsing | Select-Object -ExpandProperty Content
```

**Response JSON:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "disease": "healthy",
      "confidence": 0.95,
      "solution": "No action needed",
      "image_path": "uploads\\...",
      "created_at": "2025-12-10 16:22:17"
    }
  ],
  "pagination": {
    "limit": 10,
    "offset": 0,
    "total": 1,
    "pages": 1
  }
}
```

---

### 5. DELETE /history/:id (Delete Single Record)
Hapus record history by ID.

**Request:**
```powershell
curl.exe -X DELETE http://localhost:3000/history/1
```

**Response JSON:**
```json
{
  "success": true,
  "message": "History 1 deleted"
}
```

---

### 6. DELETE /history (Clear All History)
Hapus seluruh history.

**Request:**
```powershell
curl.exe -X DELETE http://localhost:3000/history
```

**Response JSON:**
```json
{
  "success": true,
  "message": "All history cleared"
}
```

---

## Testing Steps (Complete Flow)

1. **Check labels:**
   ```powershell
   curl.exe -s http://localhost:3000/labels | ConvertFrom-Json | ConvertTo-Json
   ```

2. **Upload test image & get prediction:**
   ```powershell
   curl.exe -X POST -F "image=@test-image.png" http://localhost:3000/predict
   ```

3. **View all history:**
   ```powershell
   curl.exe -s http://localhost:3000/history
   ```

4. **View paginated (limit 5):**
   ```powershell
   curl.exe -s "http://localhost:3000/history/paginated?limit=5&offset=0"
   ```

5. **Delete record by ID (if exists):**
   ```powershell
   curl.exe -X DELETE http://localhost:3000/history/1
   ```

6. **Clear all history:**
   ```powershell
   curl.exe -X DELETE http://localhost:3000/history
   ```

---

## Notes

- Model default menggunakan **dummy predictor** karena tidak ada ONNX/TF model. Hasil selalu `healthy` dengan confidence 0.95.
- Untuk menggunakan model asli, tempatkan:
  - **ONNX:** `models/model.onnx` + set `USE_ONNX=true` di `.env`
  - **TensorFlow:** `models/tfjs_model/model.json` + set `USE_ONNX=false` di `.env`
- Prediksi akan otomatis match label ID ke name & solution jika model mengembalikan class index.
- History disimpan ke SQLite (`data/db.sqlite`) dan tersedia selamanya (sampai di-delete).
