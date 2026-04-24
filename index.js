require('dotenv').config();
const express = require('express');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');
const app = express();

app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// ESTA FUNCIÓN CREA LA TABLA AUTOMÁTICAMENTE
const prepararBaseDeDatos = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                password TEXT NOT NULL
            );
        `);
        console.log("✅ Conexión exitosa: La tabla 'usuarios' está lista.");
    } catch (err) {
        console.error("❌ Error al preparar la base de datos:", err.message);
    }
};

prepararBaseDeDatos();

const PORT = process.env.PORT || 3000;

app.post('/registrar', async (req, res) => {
    const { nombre, password } = req.body;
    try {
        const passwordHashed = await bcrypt.hash(password, 10);
        await pool.query('INSERT INTO usuarios (nombre, password) VALUES ($1, $2)', [nombre, passwordHashed]);
        res.status(201).send("¡Usuario guardado en la base de datos de Render!");
    } catch (err) {
        console.error(err);
        res.status(500).send("Error al guardar: " + err.message);
    }
});

app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});