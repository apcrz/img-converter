#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/index.ts
var import_fs = __toESM(require("fs"));
var import_path = __toESM(require("path"));
var import_sharp = __toESM(require("sharp"));
var SUPPORTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".tiff", ".avif", ".gif", ".svg"];
async function convertImage(inputPath, outputPath, format) {
  try {
    const availableFormats = Object.keys(import_sharp.default.format);
    if (!availableFormats.includes(format)) {
      throw new Error(`Formato inv\xE1lido: ${format}`);
    }
    await (0, import_sharp.default)(inputPath).toFormat(format).toFile(outputPath);
    console.log(`\u2713 ${outputPath}`);
  } catch (error) {
    console.error(`Erro em ${inputPath}:`, error.message);
  }
}
async function convertAllImages({ dirPath, format, prefix = "", suffix = "" }) {
  const files = import_fs.default.readdirSync(dirPath);
  const targets = files.filter((file) => {
    const ext = import_path.default.extname(file).toLowerCase();
    return SUPPORTED_EXTENSIONS.includes(ext) && ext !== `.${format}`;
  });
  if (targets.length === 0) {
    console.log("Nenhuma imagem suportada encontrada para convers\xE3o.");
    return;
  }
  for (const file of targets) {
    const inputPath = import_path.default.join(dirPath, file);
    const baseName = import_path.default.basename(file, import_path.default.extname(file));
    const outputFileName = `${prefix}${baseName}${suffix}.${format}`;
    const outputPath = import_path.default.join(dirPath, outputFileName);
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
  if (!import_fs.default.existsSync(dirPath)) {
    console.log("O diret\xF3rio especificado n\xE3o existe.");
    process.exit(1);
  }
  convertAllImages({ dirPath, format, prefix, suffix });
}
processArguments();
