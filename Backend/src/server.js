require("dotenv").config();

const app = require("./app");
const http = require("http");


const server = http.createServer(app);
const pool = require('../src/config/db');


const PORT = process.env.PORT || 5000;
async function connectDB() {
  try {
    await pool.query("SELECT NOW()");
    console.log("✅ Connected to Neon PostgreSQL");
  } catch (err) {
    console.error(err);
  }
}

connectDB();


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
