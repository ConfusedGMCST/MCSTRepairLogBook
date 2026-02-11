require('dotenv').config();
const express = require('express');
const pool = require('./db');
const hpool = require('./hash');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());
app.use(express.static('static'));

app.get('/api/suhash', async (req, res) => {
	try {
		const result = await hpool.query(
			'SELECT * FROM tech_hash WHERE super = TRUE'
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

app.get('/api/admin', async (req, res) => {

	const adm = req.query.pw;

	try {
		const hashmatch = await hpool.query(
			'SELECT * FROM tech_hash WHERE super = TRUE'
		);

		let foundMatch = false;

        	hashmatch.rows.forEach((e, index) => {
                	if (bcrypt.compareSync(adm, e.hash)) {
                        	foundMatch = true;
                	}
        	})

		res.json({foundMatch: foundMatch});
		console.log(res);
	} catch (err) {
		console.error(err);
	}
});

app.post('/api/adduser', async (req, res) => {
	const { uuid, pass, isSuper, adm } = req.body;

	const hashmatch = await hpool.query(
		'SELECT * FROM tech_hash WHERE super = TRUE'
	);

	let foundMatch = false;
	
	hashmatch.rows.forEach((e, index) => {
		if (bcrypt.compareSync(adm, e.hash)) {
			foundMatch = true;
		}
	})
	
	try {
		if (foundMatch) {
			const result = await hpool.query(
				'INSERT INTO tech_hash VALUES($1, $2, $3)',
				[uuid, bcrypt.hashSync(pass, 10), isSuper]
			)
		}
	} catch (err) {
		console.error(err);
	}
});

app.post('/api/removeuser', async (req, res) => {
	const { uuid, adm } = req.body;

	const hashmatch = await hpool.query(
		'SELECT * FROM tech_hash WHERE super = TRUE'
	);

	let foundMatch = false;

	hashmatch.rows.forEach((e, index) => {
		if (bcrypt.compareSync(adm, e.hash)) {
			foundMatch = true;
		}
	});

	try {
		if (foundMatch) {
			const result = await hpool.query(
				'DELETE FROM tech_hash WHERE uuid = $1',
				[uuid]
			);
		}
	} catch (err) {
		console.error(err);
	}
});
	
app.post('/api/alterpass', async (req, res) => {
        const { uuid, pass, adm } = req.body;

	const hashmatch = await hpool.query(
                'SELECT * FROM tech_hash WHERE super = TRUE'
        )

        let foundMatch = false;
        let foundUUID = "no match uuid";
        let foundHash = "no match hash";

        hashmatch.rows.forEach((e, index) => {
                if (bcrypt.compareSync(adm, e.hash)) {
                        foundMatch = true;
                }
        })



	console.log(hashmatch);
	console.log(foundMatch);
	console.log(req.body);
	console.log(adm);

	try {
        if (foundMatch) {
                const result = await hpool.query(
                        'UPDATE tech_hash SET hash = $1 WHERE uuid = $2',
                        [bcrypt.hashSync(pass, 10), uuid]
                );
        }
	} catch (err) {
		console.error(err);
	}

        res.sendStatus(201);
});



const PORT = 3456;
const HOST = '0.0.0.0';
app.listen(PORT, HOST, () =>
  console.log(`Server running on http://${HOST}:${PORT}`)
);
