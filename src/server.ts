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
    "postgresql://neondb_owner:npg_hxmlgc26zIYs@ep-rough-heart-bio9dmbt.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
});

console.log(pool);

app.get("/", (req: Request, res: Response) => {
  console.log(req);
  // res.send("This is root route");
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "PH",
  });
});

app.post("/", async (req: Request, res: Response) => {
  // console.log(req.body);
  const { name, email, password, role } = req.body;
  // console.log(password);
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: { name, email, role },
  });
});

app.listen(port, () => {
  console.log(`The Express Server is running on the port ${port}`);
});
