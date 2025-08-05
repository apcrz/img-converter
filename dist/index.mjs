#!/usr/bin/env node

// src/index.ts
import fs from "fs";
import path from "path";
import sharp from "sharp";
var SUPPORTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".tiff", ".avif", ".gif", ".svg"];
async function convertImage(inputPath, outputPath, format) {
  try {
    const availableFormats = Object.keys(sharp.format);
    if (!availableFormats.includes(format)) {
      throw new Error(`Formato inv\xE1lido: ${format}`);
    }
    await sharp(inputPath).toFormat(format).toFile(outputPath);
    console.log(`\u2713 ${outputPath}`);
  } catch (error) {
    console.error(`Erro em ${inputPath}:`, error.message);
  }
}
async function convertAllImages({ dirPath, format, prefix = "", suffix = "" }) {
  const files = fs.readdirSync(dirPath);
  const targets = files.filter((file) => {
    const ext = path.extname(file).toLowerCase();
    return SUPPORTED_EXTENSIONS.includes(ext) && ext !== `.${format}`;
  });
  if (targets.length === 0) {
    console.log("Nenhuma imagem suportada encontrada para convers\xE3o.");
    return;
  }
  for (const file of targets) {
    const inputPath = path.join(dirPath, file);
    const baseName = path.basename(file, path.extname(file));
    const outputFileName = `${prefix}${baseName}${suffix}.${format}`;
    const outputPath = path.join(dirPath, outputFileName);
    await convertImage(inputPath, outputPath, format);
  }
}
function processArguments() {
  const args = process.argv.slice(2);
  const [dirPath, format] = args;
  const prefixArg = args.find((arg) => arg.startsWith("--prefix="));
  const suffixArg = args.find((arg) => arg.startsWith("--suffix="));
  const prefix = prefixArg ? prefixArg.split("=")[1] : "";
  const suffix = suffixArg ? suffixArg.split("=")[1] : "";
  if (!dirPath || !format) {
    console.log("Uso: convert_img <diret\xF3rio> <formato> [--prefix=abc] [--suffix=xyz]");
    process.exit(1);
  }
  if (!fs.existsSync(dirPath)) {
    console.log("O diret\xF3rio especificado n\xE3o existe.");
    process.exit(1);
  }
  convertAllImages({ dirPath, format, prefix, suffix });
}
processArguments();
