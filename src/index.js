import express from 'express';
import * as argon from 'argon2';
import * as dbq from './db.js'

const PORT = process.env.PORT || 3000
const app = express();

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


app.use((req, res, next) => {
	console.log(req.method, req.url)
	next()
});


app.use(express.json())


app.use(express.static('public'))



app.post('/api/login', async (req,res) => {
	const username = req.body.username;
	const password = req.body.password;
	
	try {
		if (null == username || null == password){
			res.status(400)
			res.send("Please fill the required fields.")
			return
		}
		const storedData = dbq.getUser(username)
		if (storedData != null){
			const validatePassword = await verifyPassword(storedData.password, password)
			if (validatePassword){
				res.status(200)
				res.send("Login Success.")
			}else {
				res.status(401)
				res.send("Invalid username or password.")
			}
		}else {
			res.status(401)
			res.send("Invalid username or password.")
		}
	}catch (err) {
		res.status(500)
		console.log("500: ", err.message)
		res.send("500: Internal server error")
	}
});

app.post('/api/register', async (req, res) => {
	const username = req.body.username;
	const password = req.body.password;
	if (null == username || null == password){
		res.status(400)
		res.send("Please fill the required fields.")
	}else if (password.length < 12 ){
		res.status(406)
		res.send('406: Password must be atleast 12 characters.');
	}else if (username.length > 16){
		res.status(406)
		res.send('406: Username can only have 16 characters.');
	}
	else if (null != dbq.getUser(username)){
		res.status(406)
		res.send('406: Username is already taken.');
		console.log("failed01")
	}
	else {
		
		dbq.createUser(username,await hashPassword(password));
		res.status(201)
		res.send('201: Successfully created.');
	}
});

app.use((req, res) => {
	res.status(404);
	res.send('404: Page or subdirectory not found');
});

app.listen(PORT, () => {
	console.log("Listening to port " + PORT)
})

