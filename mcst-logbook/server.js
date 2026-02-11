require('dotenv').config();
const express = require('express');
const pool = require('./db');
const hpool = require('./hash');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());
app.use(express.static('static'));

app.get('/api/log', async (req, res) => {
  try {
	const desired_id = req.query.id;
    const result = await pool.query(
      `SELECT * FROM public_logs WHERE repair_id = $1`, [desired_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/api/logs', async (req, res) => {
	try {
		const result = await pool.query(
			'SELECT * FROM public_logs'
		);
		res.json(result.rows);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Database error' });
	}
});

app.get('/api/registered', async (req, res) => {
	try {
		const result = await hpool.query(
			'SELECT * FROM tech_hash'
		);
		res.json(result.rows);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Database error' });
	}
});

app.post('/api/write', async (req, res) => {
	const { model, part, cost, tech, date, proc, extra, pw } = req.body;
	
	const hashmatch = await hpool.query(
		'SELECT * FROM tech_hash'
	)
	
	let foundMatch = false;
	let foundUUID = "no match uuid";
	let foundHash = "no match hash";

	hashmatch.rows.forEach((e, index) => {
		if (bcrypt.compareSync(pw, e.hash)) {
			foundMatch = true;
		}
	})

	console.log(hashmatch);
	console.log(foundMatch);

	if (foundMatch) {
		const result = await pool.query(
			'INSERT INTO public_logs (device_model, part, repair_price, repair_tech, repair_finish_date, repair_procedure, repair_notes) VALUES ($1, $2, $3, $4, $5, $6, $7)',
			[model, part, cost, tech, date, proc, extra]
		);
	}

	res.sendStatus(201);
});

const PORT = 3000;
const HOST = '0.0.0.0';
app.listen(PORT, HOST, () =>
  console.log(`Server running on http://${HOST}:${PORT}`)
);
