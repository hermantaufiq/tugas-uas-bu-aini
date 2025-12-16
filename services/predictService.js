const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const { loadOnnxModel, loadTfModel, ort, tf } = require('./modelLoader');

// Load labels mapping if available
let labels = null;
let detailedLabels = null;

function loadLabels() {
  if (labels) return labels;
  try {
    const p = process.env.LABELS_PATH || path.join(__dirname, '../labels/labels.json');
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, 'utf8');
      const obj = JSON.parse(raw);
      labels = (obj && obj.classes) ? obj.classes : null;
    }
  } catch (e) {
    console.warn('Failed to load labels:', e.message);
    labels = null;
  }
  return labels;
}

function loadDetailedLabels() {
  if (detailedLabels) return detailedLabels;
  try {
    const p = process.env.DETAILED_LABELS_PATH || path.join(__dirname, '../labels/labels-detailed.json');
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, 'utf8');
      const obj = JSON.parse(raw);
      detailedLabels = (obj && obj.classes) ? obj.classes : null;
    }
  } catch (e) {
    console.warn('Failed to load detailed labels:', e.message);
    detailedLabels = null;
  }
  return detailedLabels;
}

let modelHandle = null;
let modelType = null;

async function initModel() {
  if (modelHandle) return;
  const useOnnx = (process.env.USE_ONNX || 'true') === 'true';
  if (useOnnx) {
    const onnx = await loadOnnxModel();
    if (onnx) { modelHandle = onnx.session; modelType = 'onnx'; return; }
  }
  const tfm = await loadTfModel();
  if (tfm) { modelHandle = tfm.model; modelType = 'tf'; return; }
  // fallback to dummy predictor
  modelType = 'dummy';
}

async function predict(imagePath) {
  await initModel();
  if (modelType === 'onnx') return predictOnnx(imagePath);
  if (modelType === 'tf') return predictTf(imagePath);
  return predictDummy(imagePath);
}

async function prepareImageForModel(imagePath, width = 224, height = 224) {
  // returns Float32Array normalized to [0,1] and shape [1,3,H,W] for ONNX typical input
  const buffer = await sharp(imagePath).resize(width, height).toFormat('png').raw().toBuffer({ resolveWithObject: true });
  const { data, info } = buffer;
  const floatData = new Float32Array(info.width * info.height * info.channels);
  for (let i = 0; i < data.length; i++) floatData[i] = data[i] / 255.0;
  return { data: floatData, width: info.width, height: info.height, channels: info.channels };
}

async function predictOnnx(imagePath) {
  // This is a template: adjust input name and preprocessing to match your model
  const { data, width, height, channels } = await prepareImageForModel(imagePath);
  // ONNX often expects NCHW; our prepare returns CHW order needed rearrangement
  // Convert HWC -> CHW
  const hw = width * height;
  const chw = new Float32Array(channels * hw);
  for (let c = 0; c < channels; c++) {
    for (let i = 0; i < hw; i++) {
      chw[c * hw + i] = data[i * channels + c];
    }
  }

  const tensor = new ort.Tensor('float32', chw, [1, channels, height, width]);
  // Replace 'input' with actual input name in your model
  const feeds = { input: tensor };
  const results = await modelHandle.run(feeds);
  // Get first output value (template); real implementation must use actual output name
  const outName = Object.keys(results)[0];
  const output = results[outName].data;
  // assume classification logits -> softmax
  const scores = softmax(Array.from(output));
  const idx = argMax(scores);
  const labelList = loadLabels();
  if (labelList && labelList.length > 0) {
    const found = labelList.find((c) => c.id === idx) || labelList[idx] || null;
    return {
      disease: found ? found.name : `class_${idx}`,
      confidence: scores[idx],
      solution: found ? found.solution : `Solusi untuk class_${idx}`,
    };
  }
  return {
    disease: `class_${idx}`,
    confidence: scores[idx],
    solution: `Solusi untuk class_${idx} - sesuaikan dengan mapping penyakit`,
  };
}

async function predictTf(imagePath) {
  // Example using @tensorflow/tfjs-node; adjust to model input
  const imageBuffer = fs.readFileSync(imagePath);
  const decoded = tf.node.decodeImage(imageBuffer, 3).resizeBilinear([224, 224]).expandDims(0).toFloat().div(255);
  const pred = modelHandle.predict(decoded);
  const scores = pred.dataSync();
  const idx = argMax(Array.from(scores));
  const labelList = loadLabels();
  if (labelList && labelList.length > 0) {
    const found = labelList.find((c) => c.id === idx) || labelList[idx] || null;
    return {
      disease: found ? found.name : `class_${idx}`,
      confidence: scores[idx],
      solution: found ? found.solution : `Solution for class_${idx}`,
    };
  }
  return { disease: `class_${idx}`, confidence: scores[idx], solution: `Solution for class_${idx}` };
}

function predictDummy(imagePath) {
  // Mock predictor untuk testing tanpa model AI
  // Dalam praktik nyata, ganti ini dengan model AI yang sebenarnya
  const detailedData = loadDetailedLabels();
  
  if (detailedData && detailedData.length > 0) {
    // Return random disease dari detailed labels
    const random = detailedData[Math.floor(Math.random() * detailedData.length)];
    return {
      disease: random.displayName,
      confidence: 0.75 + Math.random() * 0.2, // confidence 75-95%
      solution: random.treatment[0] || 'Konsultasikan dengan ahli pertanian',
      description: random.description,
      symptoms: random.symptoms,
      treatment: random.treatment,
      prevention: random.prevention
    };
  }
  
  // Fallback ke data default jika detailed labels tidak ditemukan
  const diseases = [
    { 
      disease: 'Sehat', 
      confidence: 0.95, 
      solution: 'Tidak perlu tindakan khusus',
      description: 'Tanaman dalam kondisi prima',
      symptoms: ['Daun hijau cerah', 'Tidak ada bintik'],
      treatment: ['Lanjutkan perawatan rutin'],
      prevention: ['Jaga kebersihan lingkungan']
    },
    { 
      disease: 'Karat Daun', 
      confidence: 0.87, 
      solution: 'Potong daun terinfeksi dan semprot fungisida',
      description: 'Bintik coklat pada daun',
      symptoms: ['Bintik coklat-oranye', 'Bubuk kuning/coklat'],
      treatment: ['Potong daun terinfeksi', 'Semprot fungisida'],
      prevention: ['Tingkatkan sirkulasi udara']
    }
  ];
  
  const random = diseases[Math.floor(Math.random() * diseases.length)];
  return random;
}

function softmax(arr) {
  const max = Math.max(...arr);
  const exps = arr.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / sum);
}

function argMax(arr) {
  return arr.reduce((best, val, idx) => val > arr[best] ? idx : best, 0);
}

module.exports = { predict, initModel };
