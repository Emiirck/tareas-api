const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const dotenv = require('dotenv');
const { query } = require('./db');
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const PORT = process.env.PORT || 3000;

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'El id debe ser un entero positivo' });
    return null;
  }
  return id;
}

app.get('/tareas', async (_req, res) => {
  try {
    const { rows } = await query('SELECT * FROM tareas ORDER BY id ASC;');
    res.json(rows);
  } catch (err) {
    console.error('GET /tareas error:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.get('/tareas/:id', async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  try {
    const { rows } = await query('SELECT * FROM tareas WHERE id = $1;', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /tareas/:id error:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.post('/tareas', async (req, res) => {
  try {
    const { titulo, descripcion = '', completada = false } = req.body || {};
    if (!titulo || typeof titulo !== 'string' || titulo.trim() === '')
      return res.status(400).json({ error: 'El campo "titulo" es obligatorio y debe ser texto' });
    if (typeof descripcion !== 'string')
      return res.status(400).json({ error: 'El campo "descripcion" debe ser texto' });
    if (typeof completada !== 'boolean')
      return res.status(400).json({ error: 'El campo "completada" debe ser booleano' });

    await query(
      `INSERT INTO tareas (titulo, descripcion, completada)
       VALUES ($1, $2, $3);`,
      [titulo.trim(), descripcion, completada]
    );

    const { rows: all } = await query('SELECT * FROM tareas ORDER BY id ASC;');
    res.status(201).json(all);
  } catch (err) {
    console.error('POST /tareas error:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.put('/tareas/:id', async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;

  const { titulo, descripcion, completada } = req.body || {};
  if (titulo !== undefined && (typeof titulo !== 'string' || titulo.trim() === ''))
    return res.status(400).json({ error: 'Si se envía "titulo", debe ser texto no vacío' });
  if (descripcion !== undefined && typeof descripcion !== 'string')
    return res.status(400).json({ error: 'Si se envía "descripcion", debe ser texto' });
  if (completada !== undefined && typeof completada !== 'boolean')
    return res.status(400).json({ error: 'Si se envía "completada", debe ser booleano' });

  try {
    const { rows: found } = await query('SELECT * FROM tareas WHERE id = $1;', [id]);
    if (found.length === 0) return res.status(404).json({ error: 'Tarea no encontrada' });

    const current = found[0];
    const newTitulo = titulo !== undefined ? titulo.trim() : current.titulo;
    const newDesc   = descripcion !== undefined ? descripcion : current.descripcion;
    const newComp   = completada !== undefined ? completada : current.completada;

    const { rows: updated } = await query(
      `UPDATE tareas
         SET titulo=$1, descripcion=$2, completada=$3, updated_at=now()
       WHERE id=$4
       RETURNING *;`,
      [newTitulo, newDesc, newComp, id]
    );
    res.json(updated[0]);
  } catch (err) {
    console.error('PUT /tareas/:id error:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.delete('/tareas/:id', async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  try {
    const { rowCount } = await query('DELETE FROM tareas WHERE id = $1;', [id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.status(204).send();
  } catch (err) {
    console.error('DELETE /tareas/:id error:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'API de tareas',
    endpoints: {
      list: 'GET /tareas',
      getById: 'GET /tareas/:id',
      create: 'POST /tareas',
      update: 'PUT /tareas/:id',
      remove: 'DELETE /tareas/:id'
    }
  });
});


app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});


app.listen(PORT, () => {
  console.log(`API de tareas escuchando en http://localhost:${PORT}`);
});
