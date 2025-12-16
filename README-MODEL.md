# Model AI Setup Guide

## Current Status

Aplikasi saat ini menggunakan **dummy predictor** untuk testing. Model AI yang sebenarnya belum diintegrasikan.

## Cara Menambahkan Model AI

### Option 1: ONNX Model
1. Letakkan file model ONNX di folder `/models/` dengan nama `model.onnx`
2. Model harus menerima input bentuk `[1, 3, 224, 224]` (Batch, Channels, Height, Width)
3. Pastikan environment variable `USE_ONNX=true`

```bash
set MODEL_DIR=./models
set USE_ONNX=true
npm start
```

### Option 2: TensorFlow Model
1. Letakkan model di folder `/models/tfjs_model/`
2. Folder harus berisi:
   - `model.json` (model definition)
   - `model.weights.bin` (weights file)

```bash
set MODEL_DIR=./models
set USE_ONNX=false
npm start
```

## Labels Configuration

Update file `/labels/labels.json` dengan format:

```json
{
  "classes": [
    {"id": 0, "name": "Healthy", "solution": "No action needed"},
    {"id": 1, "name": "Leaf Rust", "solution": "Apply fungicide spray"},
    {"id": 2, "name": "Early Blight", "solution": "Remove infected leaves"}
  ]
}
```

## Model Input Requirements

- Image size: 224x224 pixels
- Channels: 3 (RGB)
- Normalization: Pixel values normalized to [0, 1]
- Format: Float32

## Testing Model Integration

1. Add model file to `/models/` folder
2. Update labels.json with correct class mappings
3. Restart server: `npm start`
4. Upload a test image through web interface

## Troubleshooting

- **Model not loading**: Check console logs for error messages
- **Wrong predictions**: Verify labels.json matches model output classes
- **Performance issues**: Reduce image size or use quantized model

## Production Models

Recommended models for plant disease detection:
- PlantVillage dataset-trained models
- ResNet50 or MobileNet architectures
- Pretrained on ImageNet then fine-tuned on plant diseases
