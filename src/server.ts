import { Result } from "./../node_modules/@types/pg/index.d";
import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { Pool } from "pg";
const app: Application = express();
const port = 5000;

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_hxmlgc26zIYs@ep-rough-heart-bio9dmbt.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=false&channel_binding=require",
});

const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users(
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password TEXT NOT NULL,

      role VARCHAR(20) NOT NULL DEFAULT 'attende'
      CHECK (role IN ('attende', 'organizer')),

      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
      );
      `);
    console.log("DataBase connected and tables checked suucessfully");
  } catch (error) {
    console.log("Database Connection Failed", error);
  }
};

initDB();

app.get("/", (req: Request, res: Response) => {
  console.log(req);
  // res.send("This is root route");
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "PH",
  });
});

app.post("/api/v1/auth/signup", async (req: Request, res: Response) => {
  // console.log(req.body);
  const { name, email, password, role } = req.body;
  // console.log(password);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *
    `,
    [name, email, password, role],
  );

  // console.log(result);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: result.rows[0],
  });
});

app.listen(port, () => {
  console.log(`The Express Server is running on the port ${port}`);
});
