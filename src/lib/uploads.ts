import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import db, { UPLOADS_DIR } from './db';

const ALLOWED: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/** Guarda un File subido y devuelve su ruta pública (/media/<archivo>). */
export async function saveUpload(file: unknown): Promise<string> {
  if (!file || typeof file === 'string' || !(file instanceof File) || file.size === 0) {
    throw new Error('No se recibió ninguna imagen.');
  }
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error('Formato no permitido. Usa JPG, PNG o WebP.');
  if (file.size > MAX_BYTES) throw new Error('La imagen supera el máximo de 5 MB.');

  const name = `${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(UPLOADS_DIR, name), buffer);
  return `/media/${name}`;
}

/** True si alguna tabla, postre, foto de galería o imagen de sección usa todavía `src`. */
function isReferenced(src: string): boolean {
  return !!db
    .prepare(
      `SELECT 1 FROM tablas WHERE imagen = @src
       UNION ALL SELECT 1 FROM postres WHERE imagen = @src
       UNION ALL SELECT 1 FROM galeria WHERE src = @src
       UNION ALL SELECT 1 FROM settings WHERE value = @src AND key IN ('hero_image', 'nosotros_image')
       LIMIT 1`
    )
    .get({ src });
}

/**
 * Borra del disco una imagen subida (solo si es /media/*; ignora las estáticas).
 * Llamar DESPUÉS de actualizar la BD: si otra parte del sitio aún la usa (p. ej. una foto de
 * galería asignada también a un producto), el archivo se conserva.
 */
export function deleteUpload(src: string | undefined): void {
  if (!src || !src.startsWith('/media/')) return;
  if (isReferenced(src)) return;
  const name = src.slice('/media/'.length);
  if (name.includes('/') || name.includes('..')) return;
  const file = path.join(UPLOADS_DIR, name);
  if (fs.existsSync(file)) fs.unlinkSync(file);
}
