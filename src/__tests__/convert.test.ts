import { describe, it, expect, vi } from 'vitest';
import path from 'path';
import { isImageFile } from '../index';

vi.mock('path', () => ({
   default: {
      extname: vi.fn((file: string) => `.${file.split('.').pop()?.toLowerCase() || ''}`),
   },
}));

describe('isImageFile', () => {
   it('deve verificar corretamente extensões de imagem suportadas e rejeitar as não suportadas', () => {
      const testCases: [string, boolean][] = [
         ['photo.jpg', true],
         ['photo.PNG', true],
         ['image.jpeg', true],
         ['image.webp', true],
         ['test.tiff', true],
         ['test.avif', true],
         ['animation.gif', true],
         ['doc.txt', false],
         ['script.exe', false],
         ['noextension', false],
         ['photo.JPG', true], // Case insensitive
      ];

      for (const [file, expected] of testCases) {
         expect(isImageFile(file)).toBe(expected);
      }
   });
});