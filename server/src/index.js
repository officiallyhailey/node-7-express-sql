// ---------------------------------
// Boilerplate Code to Set Up Server
// ---------------------------------
// import Node modules
import express from "express";
import pg from "pg"; // pg stands for PostgreSQL - connecting to database

// import configuration file
import config from "./config.js";

// connect to our PostgreSQL database, db for short with a constructor function called Pool() that takes in an object with a connectionString property that is set to the value of config.databaseUrl, and an ssl property that is set to true
const db = new pg.Pool({
    connectionString: config.databaseUrl,
    ssl: true
})

const app = express(); // creating an instance of the express module

app.use(express.json()); // This server will receive and respond in JSON format

const port = 3000; // Setting which port to listen to to receive requests

//defining our port, then turning on our server to listen for requests
app.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});
// ---------------------------------
// Helper Functions
// ---------------------------------

// 1. getAllAnimals()
async function getAllAnimals() {
    try {
        const result = await db.query("SELECT * FROM animals");
        return result.rows;
    } catch (error) {
        console.error("Error getting all animals:", error);
        return null;
    }
}

// 2. getOneAnimalByName(name)

// This function takes in a name parameter and queries the database for an animal with that name. It returns the first row of the result, which is the animal object. If there is an error, it logs the error and returns null. The array outside of the query is used to prevent SQL injection attacks by parameterizing the query.
async function getOneAnimalByName(name) {
    try {
        const result = await db.query("SELECT * FROM animals WHERE name = $1", [name]);
        return result.rows[0];
    } catch (error) {
        console.error("Error getting the animal by name:", error);
        return null;
    }
}

// 3. getOneAnimalById(id)
// async = asynchronous function that returns a promise. This allows us to use the await keyword inside the function to wait for the database query to complete before returning the result.
// function = takes in an id parameter and queries the database for an animal with that id. 
// try = if the query is successful, return the first row of the result, which is the animal object.
//const result = declaring a variable called result and assigning it the value of the query that is being executed 
// await = wait for the query to complete before moving on to the next line of code.
// db.query("SELECT * FROM animals WHERE id = $1", [id]); = query the database for an animal with that id.
// return result.rows[0]; = return the first row of the result, which is the animal object.
// catch (error) = if there is an error, log the error and return null.
async function getOneAnimalById(id) {
    try {
        const result = await db.query("SELECT * FROM animals WHERE id = $1", [id]);
        return result.rows[0];
    } catch (error) {
        console.error("Error getting the animal by ID:", error);
        return null;
    }
}

// 4. getNewestAnimal()
async function getNewestAnimal() {
    try {
        const result = await db.query("SELECT * FROM animals ORDER BY id DESC LIMIT 1");
        return result.rows[0];
    } catch (error) {
        console.error("Error getting the newest animal:", error);
        return null;
    }
}

// 5. 🌟 BONUS CHALLENGE — getAllMammals()
async function getAllMammals() {
    try {
        const result = await db.query("SELECT * FROM animals WHERE category = 'mammal'");
        return result.rows;
    } catch (error) {
        console.error("Error getting all mammals:", error);
        return null;
    }
}

// 6. 🌟 BONUS CHALLENGE — getAnimalsByCategory(category)
async function getAnimalsByCategory(category) {
    try {
        const result = await db.query("SELECT * FROM animals WHERE category = $1", [category]);
        return result.rows;
    } catch (error) {
        console.error("Error getting animals by category:", error);
        return null;
    }
}

// 7. deleteOneAnimal(id)
async function deleteOneAnimal(id) {
    try {
        const result = await db.query("DELETE FROM animals WHERE id = $1 RETURNING *", [id]);
        return result.rows[0];
    } catch (error) {
        console.error("Error deleting animal:", error);
        return null;
    }
}

// 8. addOneAnimal(name, category, can_fly, lives_in)
async function addOneAnimal(name, category, can_fly, lives_in) {
    try {
        const result = await db.query(
            "INSERT INTO animals (name, category, can_fly, lives_in) VALUES ($1, $2, $3, $4) RETURNING *",
            [name, category, can_fly, lives_in]
        );
        return result.rows[0];
    } catch (error) {
        console.error("Error adding animal:", error);
        return null;
    }
}

// 9. updateOneAnimalName(id, newName)
async function updateOneAnimalName(id, newName) {
    try {
        const result = await db.query(
            "UPDATE animals SET name = $1 WHERE id = $2 RETURNING *",
            [newName, id]
        );
        return result.rows[0];
    } catch (error) {
        console.error("Error updating animal name:", error);
        return null;
    }
}

// 10. updateOneAnimalCategory(id, newCategory)
async function updateOneAnimalCategory(id, newCategory) {
    try {
        const result = await db.query(
            "UPDATE animals SET category = $1 WHERE id = $2 RETURNING *",
            [newCategory, id]
        );
        return result.rows[0];
    } catch (error) {
        console.error("Error updating animal category:", error);
        return null;
    }
}

// 11. 🌟 BONUS CHALLENGE — addManyAnimals(animals)


// ---------------------------------
// API Endpoints
// ---------------------------------

// 1. GET /get-all-animals
app.get("/get-all-animals", async (req, res) => {
    const animals = await getAllAnimals();
    res.json(animals);
});

// 2. GET /get-one-animal-by-name/:name
app.get("/get-one-animal-by-name/:name", async (req, res) => {
    const animal = await getOneAnimalByName(req.params.name);
    res.json(animal);
});

// 3. GET /get-one-animal-by-id/:id
app.get("/get-one-animal-by-id/:id", async (req, res) => {
    const animal = await getOneAnimalById(req.params.id);
    res.json(animal);
});

// 4. GET /get-newest-animal
app.get("/get-newest-animal", async (req, res) => {
    const animal = await getNewestAnimal();
    res.json(animal);
});

// 5. 🌟 BONUS CHALLENGE — GET /get-all-mammals
app.get("/get-all-mammals", async (req, res) => {
    const animals = await getAllMammals();
    res.json(animals);
});

// 6. 🌟 BONUS CHALLENGE — GET /get-animals-by-category/:category
app.get("/get-animals-by-category/:category", async (req, res) => {
    const animals = await getAnimalsByCategory(req.params.category);
    res.json(animals);
});

// 7. POST /delete-one-animal/:id
app.post("/delete-one-animal/:id", async (req, res) => {
    const animal = await deleteOneAnimal(req.params.id);
    res.send(`Extinct: ${animal.name} was deleted!`);
});

// 8. POST /add-one-animal
app.post("/add-one-animal", async (req, res) => {
    const { name, category, can_fly, lives_in } = req.body;
    const animal = await addOneAnimal(name, category, can_fly, lives_in);
    res.send(`The farm has grown: ${animal.name} was added!`);
});

// 9. POST /update-one-animal-name
app.post("/update-one-animal-name", async (req, res) => {
    const { id, newName } = req.body;
    await updateOneAnimalName(id, newName);
    res.send(`All better: their name is now ${newName}!`);
});

// 10. POST /update-one-animal-category
app.post("/update-one-animal-category", async (req, res) => {
    const { id, newCategory } = req.body;
    await updateOneAnimalCategory(id, newCategory);
    res.send(`Updated: the animal's category is now ${newCategory}!`);
});

// 11. 🌟 BONUS CHALLENGE — POST /add-many-animals
