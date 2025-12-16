const fs = require('fs');
const path = require('path');
const ort = require('onnxruntime-node');
let tf;
try { tf = require('@tensorflow/tfjs-node'); } catch (e) { tf = null; }

const MODEL_DIR = process.env.MODEL_DIR || path.join(__dirname, '../models');

async function loadOnnxModel(filename = 'model.onnx') {
  const fp = path.join(MODEL_DIR, filename);
  if (!fs.existsSync(fp)) return null;
  const session = await ort.InferenceSession.create(fp);
  return { type: 'onnx', session };
}

async function loadTfModel(dir = 'tfjs_model') {
  if (!tf) return null;
  const fp = path.join(MODEL_DIR, dir);
  if (!fs.existsSync(fp)) return null;
  const model = await tf.loadLayersModel(`file://${fp}/model.json`);
  return { type: 'tf', model };
}

module.exports = { loadOnnxModel, loadTfModel, ort, tf };
