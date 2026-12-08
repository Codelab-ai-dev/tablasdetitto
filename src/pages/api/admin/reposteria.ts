import type { APIRoute } from 'astro';
import db from '../../../lib/db';
import { saveUpload, deleteUpload } from '../../../lib/uploads';
import { categoriasPostres } from '../../../config';

const back = (redirect: (url: string) => Response, msg: string, ok = true) =>
  redirect(`/admin/reposteria?${ok ? 'ok' : 'err'}=${encodeURIComponent(msg)}`);

const hasFile = (f: unknown): f is File => f instanceof File && f.size > 0;

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  // El botón pulsado va después del input oculto en el formulario, así que manda el último valor.
  const action = String(form.getAll('_action').pop() || '');

  const nombre = String(form.get('nombre') || '').trim();
  const categoriaRaw = String(form.get('categoria') || '').trim();
  const categoria = (categoriasPostres as readonly string[]).includes(categoriaRaw)
    ? categoriaRaw
    : categoriasPostres[0];
  const presentacion = String(form.get('presentacion') || '').trim();
  const precio = String(form.get('precio') || '').trim();
  const descripcion = String(form.get('descripcion') || '').trim();
  const destacada = form.get('destacada') === '1' ? 1 : 0;
  const disponible = form.get('disponible') === '1' ? 1 : 0;
  const orden = parseInt(String(form.get('orden') || '0'), 10) || 0;
  const id = parseInt(String(form.get('id') || '0'), 10) || 0;
  const file = form.get('imagen');
  const quitarImagen = form.get('quitar_imagen') === '1';
  // Foto elegida de la galería: solo se acepta si de verdad existe en la galería.
  const elegida = String(form.get('imagen_galeria') || '').trim();
  const desdeGaleria =
    elegida && db.prepare('SELECT 1 FROM galeria WHERE src = ?').get(elegida) ? elegida : '';

  try {
    if (action === 'create') {
      if (!nombre) return back(redirect, 'El nombre es obligatorio.', false);
      const imagen = hasFile(file) ? await saveUpload(file) : desdeGaleria;
      db.prepare(
        'INSERT INTO postres (nombre, categoria, presentacion, precio, descripcion, imagen, destacada, disponible, orden) VALUES (?,?,?,?,?,?,?,?,?)'
      ).run(nombre, categoria, presentacion, precio, descripcion, imagen, destacada, disponible, orden);
      return back(redirect, 'Producto agregado.');
    }

    if (action === 'update') {
      if (!id) return back(redirect, 'Producto no encontrado.', false);
      if (!nombre) return back(redirect, 'El nombre es obligatorio.', false);
      const row = db.prepare('SELECT imagen FROM postres WHERE id=?').get(id) as
        | { imagen: string }
        | undefined;
      if (!row) return back(redirect, 'Producto no encontrado.', false);

      let imagen = row.imagen;
      if (hasFile(file)) imagen = await saveUpload(file);
      else if (desdeGaleria) imagen = desdeGaleria;
      else if (quitarImagen) imagen = '';

      db.prepare(
        'UPDATE postres SET nombre=?, categoria=?, presentacion=?, precio=?, descripcion=?, imagen=?, destacada=?, disponible=?, orden=? WHERE id=?'
      ).run(nombre, categoria, presentacion, precio, descripcion, imagen, destacada, disponible, orden, id);
      if (imagen !== row.imagen) deleteUpload(row.imagen);
      return back(redirect, 'Producto actualizado.');
    }

    if (action === 'delete') {
      if (!id) return back(redirect, 'Producto no encontrado.', false);
      const row = db.prepare('SELECT imagen FROM postres WHERE id=?').get(id) as
        | { imagen: string }
        | undefined;
      db.prepare('DELETE FROM postres WHERE id=?').run(id);
      if (row) deleteUpload(row.imagen);
      return back(redirect, 'Producto eliminado.');
    }

    return back(redirect, 'Acción no válida.', false);
  } catch (e) {
    return back(redirect, 'Error: ' + (e instanceof Error ? e.message : 'desconocido'), false);
  }
};
