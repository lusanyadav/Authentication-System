
import { configDotenv } from "dotenv";
import express from "express";
import cors from "cors";
import colors from "colors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import { userRouter } from "./routes/user.routes.js";
configDotenv();
const app = express();
const PORT = process.env.PORT;

app.use(cors("*"));
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1", userRouter);
app.listen(PORT, () => {
    connectDB();
    console.log("server is running successfully".red);
})