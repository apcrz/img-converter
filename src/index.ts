#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

interface Options {
  dirPath: string;
  format: string;
  outputDir?: string;
  recursive: boolean;
  quality?: number;
  overwrite: boolean;
  prefix: string;
  suffix: string;
}

export const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.tiff', '.avif', '.gif'];

export function isImageFile(file: string) {
  return SUPPORTED_EXTENSIONS.includes(path.extname(file).toLowerCase());
}

export async function collectFiles(dir: string, recursive: boolean): Promise<string[]> {
  let results: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (recursive) {
        results = results.concat(await collectFiles(fullPath, true));
      }
    } else if (entry.isFile() && isImageFile(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

export async function convertImage(inputPath: string, outputPath: string, format: string, quality?: number) {
  let pipeline = sharp(inputPath).toFormat(format as keyof sharp.FormatEnum);

  if (quality !== undefined) {
    if (format === 'jpeg' || format === 'jpg') pipeline = pipeline.jpeg({ quality });
    else if (format === 'webp') pipeline = pipeline.webp({ quality });
    else if (format === 'avif') pipeline = pipeline.avif({ quality });
  }

  await pipeline.toFile(outputPath);
  console.log(`✓ Convertido: ${outputPath}`);
}

export async function convertAllImages(options: Options) {
  const { dirPath, format, outputDir, recursive, quality, overwrite, prefix, suffix } = options;

  const files = await collectFiles(dirPath, recursive);

  if (files.length === 0) {
    console.log('Nenhuma imagem encontrada para conversão.');
    return;
  }

  for (const inputFile of files) {
    const baseName = path.basename(inputFile, path.extname(inputFile));
    const outputFolder = outputDir ? path.resolve(outputDir) : path.dirname(inputFile);
    if (!fs.existsSync(outputFolder)) {
      fs.mkdirSync(outputFolder, { recursive: true });
    }

    const outputFile = path.join(outputFolder, `${prefix}${baseName}${suffix}.${format}`);

    if (!overwrite && fs.existsSync(outputFile)) {
      console.log(`⚠️ Ignorado (existe): ${outputFile}`);
      continue;
    }

    try {
      await convertImage(inputFile, outputFile, format, quality);
    } catch (e: unknown) {
      console.error(`Erro ao converter ${inputFile}: ${(e as Error).message}`);
    }
  }
}

export function parseArgs(): Options {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.log(`Uso: convert_img <diretório> <formato> [--output-dir=dir] [--recursive] [--quality=85] [--overwrite] [--prefix=abc] [--suffix=xyz]`);
    process.exit(1);
  }

  const dirPath = args[0];
  const format = args[1].toLowerCase();

  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
    console.error('Diretório inválido.');
    process.exit(1);
  }

  let outputDir: string | undefined;
  let recursive = false;
  let quality: number | undefined;
  let overwrite = false;
  let prefix = '';
  let suffix = '';

  for (const arg of args.slice(2)) {
    if (arg === '--recursive') recursive = true;
    else if (arg === '--overwrite') overwrite = true;
    else if (arg.startsWith('--output-dir=')) outputDir = arg.split('=')[1];
    else if (arg.startsWith('--quality=')) {
      const q = Number(arg.split('=')[1]);
      if (!isNaN(q) && q >= 1 && q <= 100) quality = q;
      else {
        console.error('Qualidade deve ser número entre 1 e 100.');
        process.exit(1);
      }
    }
    else if (arg.startsWith('--prefix=')) prefix = arg.split('=')[1];
    else if (arg.startsWith('--suffix=')) suffix = arg.split('=')[1];
    else {
      console.warn(`Argumento desconhecido ignorado: ${arg}`);
    }
  }

  return { dirPath, format, outputDir, recursive, quality, overwrite, prefix, suffix };
}

async function main() {
  const options = parseArgs();
  await convertAllImages(options);
}

if (require.main === module) {
  main();
}