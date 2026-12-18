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

      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        date TIMESTAMPTZ NOT NULL,
        location VARCHAR(255) NOT NULL,
        total_seats INTEGER NOT NULL CHECK (total_seats > 0),
        available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
        price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
        organizer_id INTEGER NOT NULL REFERENCES users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CHECK (available_seats <= total_seats)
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
  try {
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
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.post("/api/v1/auth/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    // console.log(password);

    const result = await pool.query(
      `
    INSERT INTO users ( email, password) VALUES ($1, $2) RETURNING *
    `,
      [email, password],
    );

    // console.log(result);

    res.status(200).json({
      success: true,
      message: "Login successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(400).json({
      success: true,
      message: error?.message,
      error: error,
    });
  }
});

app.post("/api/v1/events", async (req: Request, res: Response) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      req.body ?? {};

    const errors: { field: string; message: string }[] = [];
    if (!title || typeof title !== "string")
      errors.push({ field: "title", message: "Title is required" });
    if (!description || typeof description !== "string")
      errors.push({
        field: "description",
        message: "Description is required",
      });
    if (!category || typeof category !== "string")
      errors.push({ field: "category", message: "Category is required" });
    if (!date || typeof date !== "string" || isNaN(Date.parse(date)))
      errors.push({ field: "date", message: "Valid date is required" });
    if (!location || typeof location !== "string")
      errors.push({ field: "location", message: "Location is required" });
    if (!Number.isInteger(total_seats) || total_seats <= 0)
      errors.push({
        field: "total_seats",
        message: "Must be greater than 0",
      });
    if (typeof price !== "number" || price < 0)
      errors.push({ field: "price", message: "Must be 0 or greater" });

    const result = await pool.query(
      `INSERT INTO events
          (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
         VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
         RETURNING *`,
      [title, description, category, date, location, total_seats, price],
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.listen(port, () => {
  console.log(`The Express Server is running on the port ${port}`);
});
