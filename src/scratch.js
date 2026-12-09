import * as crud from './db.js';
import * as argon from 'argon2';

async function hashPassword(plainPassword) {
	const options = {
		type: argon.argon2id, 
		memoryCost: 18555,     
		timeCost: 2,           
		parallelism: 2,        
		hashLength: 32         
	};
	try {
		const hash = await argon.hash(plainPassword, options);
		return hash;
	}catch (err) {
		console.error('Hashing failed:', err);
		throw err;
	}
}
async function verifyPassword(storedHash, plainPassword) {
	return await argon.verify(storedHash, plainPassword);
}
const password = "Hello"
crud.createUser("pen",await hashPassword(password))
console.log(crud.getUser("pen").password)
console.log(await verifyPassword(crud.getUser("pen").password, password))