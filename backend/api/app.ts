import express from "express";
import type { Application, Request, Response } from "express";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import postRoutes from "./routes/post.js";
import commentRoutes from "./routes/comment.js";
import { verifyToken } from "./middleware/auth.js";
import cookieParser from "cookie-parser";

const app: Application = express();
const PORT: number = 3001;

app.use(express.json());
app.use(cookieParser());
app.use(verifyToken);

app.get('/', (req: Request, res: Response) => {
    res.status(200).send("Hello from the OPS Brainworks API!");
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/post', postRoutes)
app.use('/api/comment', commentRoutes)

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});