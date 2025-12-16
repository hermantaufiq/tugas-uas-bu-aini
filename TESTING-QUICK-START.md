# 🚀 Quick Testing Guide

## Access Points

| URL | Purpose |
|-----|---------|
| http://localhost:3000 | Main web application |
| http://localhost:3000/test.html | API test dashboard |
| http://localhost:3000/labels | API: List diseases |
| http://localhost:3000/history | API: Prediction history |
| http://localhost:3000/stats | API: Real-time statistics |

---

## 🧪 Quick Tests You Can Run Now

### Test 1: Web Interface (5 minutes)
1. Go to http://localhost:3000
2. Click "Predict" tab
3. Drag an image file onto upload area (or click "Choose File")
4. View the prediction result
5. Check if disease description, symptoms, treatment shown
6. Click "History" tab - see prediction saved
7. Click "Labels" tab - see all 6 diseases
8. Click "Statistics" - see request metrics

**Expected Result:** ✅ All three tabs work, disease info in Indonesian

---

### Test 2: API Endpoints (3 minutes)
1. Go to http://localhost:3000/test.html
2. Click "Test All" button
3. Wait for results
4. Should see "✓ Success" for all 3 endpoints

**Expected Result:** ✅ All endpoints respond with correct JSON

---

### Test 3: File Upload (2 minutes)
1. Go to http://localhost:3000
2. Upload an image file
3. Check browser console (F12) for errors
4. Should see prediction result displayed

**Supported Files:** PNG, JPG, GIF (under 10MB)

**Expected Result:** ✅ File accepted and prediction shown

---

### Test 4: Rate Limiting (2 minutes)
1. Go to http://localhost:3000/test.html
2. Click "Test All" button multiple times rapidly
3. Watch headers in network tab (F12 > Network)
4. After ~20 requests/15min should see 429 status

**Expected Result:** ✅ Rapid requests are rate limited

---

### Test 5: Logs (1 minute)
1. Open terminal/PowerShell
2. Navigate to project folder
3. Run: `ls logs/`
4. Should see log files: all.log, info.log

**Expected Result:** ✅ Log files created and populated

---

## 🎯 Common Issues & Solutions

### Issue: Server not responding
**Solution:**
```powershell
# Check if server is running
Get-Process node

# If not running:
cd "c:\laragon\www\bu nuraini"
npm start
```

### Issue: Port 3000 already in use
**Solution:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID)
taskkill /PID [PID] /F

# Then restart server
npm start
```

### Issue: File upload fails
**Solution:**
- Check file size (must be <10MB)
- Check file type (PNG, JPG, GIF only)
- Check browser console for error messages
- Ensure uploads/ folder has write permissions

### Issue: Database errors
**Solution:**
```powershell
# Delete database and recreate
rm db/predictions.db

# Restart server
npm start
```

---

## 📊 API Response Examples

### Successful Prediction
```json
{
  "success": true,
  "data": {
    "disease": "Hawar Awal (Early Blight)",
    "confidence": 0.87,
    "description": "Penyakit yang disebabkan oleh jamur...",
    "symptoms": [
      "Bercak coklat pada daun",
      "Lingkaran konsentrik...",
      "Kering dan mengering..."
    ],
    "treatment": [
      "Semprotkan fungisida...",
      "Buang daun yang terkena..."
    ],
    "prevention": [
      "Jaga kelembaban tetap rendah...",
      "Hindari penyiraman dari atas..."
    ]
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": "No image file provided"
}
```

### Labels Response
```json
{
  "success": true,
  "data": {
    "classes": [
      {
        "id": 0,
        "name": "Healthy",
        "displayName": "Sehat (Healthy)"
      },
      {
        "id": 1,
        "name": "Leaf Rust",
        "displayName": "Karat Daun (Leaf Rust)"
      },
      ...
    ]
  }
}
```

---

## 🛠️ Useful Commands

```powershell
# Start server
npm start

# Run all tests
npm test

# View logs in real-time
Get-Content logs/all.log -Tail 20 -Wait

# Check server status
curl http://localhost:3000/stats

# Clear logs
rm logs/*.log

# Kill server
Get-Process node | Stop-Process -Force
```

---

## 📈 Performance Benchmarks

| Operation | Time | Status |
|-----------|------|--------|
| Server startup | ~1-2 seconds | ✅ Good |
| Page load | ~500ms | ✅ Good |
| File upload | ~200-300ms | ✅ Good |
| Prediction | ~100-150ms | ✅ Good |
| History query | ~50ms | ✅ Good |

---

## ✅ Pre-Deployment Checklist

Before going live:

- [ ] Server runs without errors
- [ ] All 3 tabs work on web interface
- [ ] File upload works with images
- [ ] Prediction shows correct format
- [ ] History tab shows saved predictions
- [ ] Labels tab shows all 6 diseases
- [ ] Test dashboard shows all green
- [ ] Logs are being created
- [ ] Rate limiting is active
- [ ] No console errors in browser

---

## 📞 Contact & Support

For issues:
1. Check logs: `logs/all.log`
2. Run test dashboard: http://localhost:3000/test.html
3. Check browser console: F12 > Console
4. Review README.md for detailed docs

---

**Last Updated:** December 10, 2025  
**Version:** 1.0.0  
**Status:** Ready for Testing

