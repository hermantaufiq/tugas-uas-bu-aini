# QUICK START

## 1. Install & Run
```powershell
cd "C:\laragon\www\bu nuraini"
npm install
npm start
```

Server ready at `http://localhost:3000`

## 2. Test Upload (dari terminal lain)
```powershell
curl.exe -X POST -F "image=@test-image.png" http://localhost:3000/predict
```

Output:
```json
{
  "success": true,
  "data": {
    "disease": "healthy",
    "confidence": 0.95,
    "solution": "No action needed",
    "image_url": "/uploads/..."
  }
}
```

## 3. Check History
```powershell
curl.exe http://localhost:3000/history
```

## 4. View Labels
```powershell
curl.exe http://localhost:3000/labels
```

---

## Full Docs
- **README.md** - lengkap (setup, API, deploy, optimasi)
- **API-TESTING.md** - semua endpoint examples
- **SETUP-COMPLETE.md** - status & langkah selanjutnya

## Next Steps
1. Pasang model asli (ONNX atau TensorFlow) → edit `services/predictService.js`
2. Update label mapping di `labels/labels.json` sesuai model
3. Buat frontend (HTML/React) untuk upload & display
4. Deploy ke Render / Railway

---

## Port Busy?
```powershell
netstat -ano | findstr :3000
taskkill /PID <pid> /F
```

Or use different port:
```powershell
$env:PORT=4000; npm start
```
