import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import {
  tablas as seedTablas,
  galeria as seedGaleria,
  contacto as seedContacto,
  site as seedSite,
  postres as seedPostres,
} from '../config';

// Directorio de datos persistente (volumen en Coolify). Por defecto ./data en local.
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// En `astro dev`, Vite vuelve a ejecutar este módulo cada vez que cambia un archivo. Reutilizamos
// una única conexión global: abrir una nueva en cada recarga y dejar la anterior al recolector de
// basura hace que better-sqlite3 aborte el proceso en Node 24 ("Assertion failed: (env) != nullptr").
const globalDb = globalThis as typeof globalThis & { __tablasDb?: Database.Database };
const db = (globalDb.__tablasDb ??= new Database(path.join(DATA_DIR, 'app.db')));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS tablas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    porciones TEXT NOT NULL DEFAULT '',
    precio TEXT NOT NULL DEFAULT '',
    descripcion TEXT NOT NULL DEFAULT '',
    destacada INTEGER NOT NULL DEFAULT 0,
    orden INTEGER NOT NULL DEFAULT 0,
    imagen TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS postres (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    categoria TEXT NOT NULL DEFAULT '',
    presentacion TEXT NOT NULL DEFAULT '',
    precio TEXT NOT NULL DEFAULT '',
    descripcion TEXT NOT NULL DEFAULT '',
    imagen TEXT NOT NULL DEFAULT '',
    destacada INTEGER NOT NULL DEFAULT 0,
    disponible INTEGER NOT NULL DEFAULT 1,
    orden INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS galeria (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    src TEXT NOT NULL,
    caption TEXT NOT NULL DEFAULT '',
    categoria TEXT NOT NULL DEFAULT 'Tablas',
    orden INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    expires_at INTEGER NOT NULL
  );
`);

migrate();
seed();

// Migraciones aditivas para bases de datos existentes.
function migrate() {
  addColumn('tablas', 'imagen', "TEXT NOT NULL DEFAULT ''");
  // Las fotos que ya existían eran de tablas.
  addColumn('galeria', 'categoria', "TEXT NOT NULL DEFAULT 'Tablas'");
}

function addColumn(table: string, column: string, definition: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function seed() {
  // Tablas y galería se siembran una sola vez; si el admin las vacía, no vuelven a aparecer.
  seedOnce('tablas', () => {
    const ins = db.prepare(
      'INSERT INTO tablas (nombre, porciones, precio, descripcion, destacada, orden) VALUES (?,?,?,?,?,?)'
    );
    seedTablas.forEach((t, i) =>
      ins.run(t.nombre, t.porciones, t.precio, t.descripcion, t.destacada ? 1 : 0, i)
    );
  });

  seedOnce('postres', () => {
    const ins = db.prepare(
      'INSERT INTO postres (nombre, categoria, presentacion, precio, descripcion, destacada, orden) VALUES (?,?,?,?,?,?,?)'
    );
    seedPostres.forEach((p, i) =>
      ins.run(p.nombre, p.categoria, p.presentacion, p.precio, p.descripcion, p.destacada ? 1 : 0, i)
    );
  });

  seedOnce('galeria', () => {
    const ins = db.prepare('INSERT INTO galeria (src, caption, orden) VALUES (?,?,?)');
    seedGaleria.forEach((g, i) => ins.run(g.src, g.caption, i));
  });

  // Settings (solo si faltan, para no pisar ediciones)
  setDefault('whatsapp', seedContacto.whatsapp);
  setDefault('instagram', seedContacto.instagram);
  setDefault('instagram_url', seedContacto.instagramUrl);
  setDefault('email', seedContacto.email);
  setDefault('zona', seedSite.zona);
  setDefault('hero_image', '/images/tabla-1.jpg');
  setDefault('nosotros_image', '/images/tabla-3.jpg');

  // Cuenta admin: la fuente de verdad son las variables de entorno.
  const username = process.env.ADMIN_USER || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'changeme';
  const hash = bcrypt.hashSync(password, 10);
  db.prepare('DELETE FROM admin').run();
  db.prepare('INSERT INTO admin (username, password_hash) VALUES (?,?)').run(username, hash);
}

// Inserta los datos iniciales de `table` si nunca se sembró. Una BD previa que ya tiene filas
// solo se marca como sembrada.
function seedOnce(table: 'tablas' | 'galeria' | 'postres', insert: () => void) {
  const flag = `seeded_${table}`;
  if (db.prepare('SELECT 1 FROM settings WHERE key = ?').get(flag)) return;
  const count = (db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get() as { c: number }).c;
  if (count === 0) insert();
  setDefault(flag, '1');
}

function setDefault(key: string, value: string) {
  db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?,?)').run(key, value);
}

export default db;
