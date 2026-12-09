import Database from 'better-sqlite3';

import fs from 'node:fs/promises';

await fs.mkdir('data/', { recursive: true });

const schema = await fs.readFile('src/schema.sql', 'utf8');


const db = new Database('data/app.db');
db.pragma('foreign_keys = ON');

db.exec(schema);


// CREATE
export function createUser(username, password) {
	try {
		const info = db
			.prepare('INSERT INTO users (username, password) VALUES (?, ?)')
			.run(username, password);
		return info.lastInsertRowid;
	} catch (err) {
		if (err.code === 'SQLITE_CONSTRAINT_PRIMARY_KEY') {
			return console.error('Duplicate entry:', err.message);
		}
		else {
			throw err; // Re-throw unexpected database errors
		}
	}
}



// READ (all)
export function getAllUsers() {
	return db.prepare('SELECT * FROM users').all();
}

// READ (one)
export function getUser(username) {
	return db.prepare('SELECT username,password FROM users WHERE username = ?').get(username);
}

// UPDATE
export function updatePassword(username, password) {
	const info = db
		.prepare('UPDATE users SET password = ? WHERE username = ?')
		.run(password, username);
	return info.changes;                  // how many rows were changed
}

// DELETE
export function deleteUser(username) {
	const info = db.prepare('DELETE FROM users WHERE username = ?').run(username);
	return info.changes;
}