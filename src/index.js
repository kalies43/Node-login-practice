import express from 'express';
import * as argon from 'argon2';
import * as dbq from './db.js'
import { randomBytes } from 'node:crypto';
const PORT = process.env.PORT || 3000
const app = express();


const minPasswordLength = 12
const maxPasswordLength = 64
const minUsernameLength = 4
const maxUsernameLength = 16

const DUMMYHASH = await hashPassword(randomBytes(32))



async function hashPassword(plainPassword) {
	const options = {
    	type: argon.argon2id, 
    	memoryCost: 19456,     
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
function invalidUsername(username){
	if (typeof username === "string"){
		if (username.length < minUsernameLength || username.length > maxUsernameLength) return true;
		const allowedChars = "abcdefghijklmnopqrstuvwxyz0123456789._-";
		for (let char of username.toLowerCase()) {
			if (!allowedChars.includes(char)) {
				return true;
			}
		}
		return false;
	}else{ return true}
	
}
function invalidPassword(password){
	const result = (typeof password === "string") && password.length >= minPasswordLength && password.length <= maxPasswordLength
	return !result
}



app.use((req, res, next) => {
	console.log(req.method, req.url)
	next()
});


app.use(express.json())


app.use(express.static('public'))

app.post('/api/login', async (req,res) => {
	try {
		if (!req.is("application/json")){
			res.status(415)
			res.json("Content-Type must be application/json")
			console.error("Error: Not a json")
			return
		}


		const rawUsername = req.body.username;
		const password = req.body.password;


		if (invalidUsername(rawUsername) || invalidPassword(password)){
			res.status(400)
			res.json("Please fill the required fields.")
			return
		}
		const username = rawUsername.toLowerCase();
		const storedData = dbq.getUser(username)

		if (storedData != null){
			const validatePassword = await verifyPassword(storedData.password, password)
			if (validatePassword){
				res.status(200)
				res.json("Logged In")
			}else {
				res.status(401)
				res.json("Invalid username or password.")
			}
		}else {
			const stall = await argon.verify(DUMMYHASH, password)
			res.status(401)
			res.json("Invalid username or password.")
		}
	}catch (err) {
		res.status(500)
		console.error("500: ", err.message)
		res.json("500: Internal server error")
	}
});


app.post('/api/register', async (req, res) => {
	try{
		if (!req.is("application/json")){
			res.status(415)
			res.json("Content-Type must be application/json")
			console.error("Error: Not a json")
			return
		}


		const username = req.body.username;
		const password = req.body.password;
		

		if (invalidUsername(username)){
			res.status(422)
			res.json(`Username must be between ${minUsernameLength} to ${maxUsernameLength} characters.`);
		}else if (invalidPassword(password)){
			res.status(422)
			res.json('Password must be between 12 to 64 characters.');
		}else {
			const parsedUsername = username.toLowerCase()
			if (null != dbq.getUser(parsedUsername)){
				res.status(409)
				res.json('Username is already taken.');
				console.error("409: Username is already taken.")
				return
			}
			const createdUser = dbq.createUser(parsedUsername, await hashPassword(password));
			if (createdUser === false) {
				res.status(409)
				res.json('Username is already taken.');
				return
			}
			res.status(201)
			res.json('Successfully created.');
		}
	}catch (err){
		res.status(500)
		console.error("500: ", err.message)
		res.json("Internal server error")
	}
	
});

app.use((req, res) => {
	res.status(404);
	res.json('404: Page or subdirectory not found');
});

app.listen(PORT, () => {
	console.log("Listening to port " + PORT)
})

