import express from "express";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import postRoutes from "./routes/post.js";
import usersRoutes from "./routes/users.js";
import { verifyToken } from "./middleware/auth.js";
import cookieParser from "cookie-parser";
const app = express();
const PORT = 3001;
app.use(express.json());
app.use(cookieParser());
app.use(verifyToken);
app.get('/', (req, res) => {
    res.status(200).send("Hello from the OPS Brainworks API!");
});
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/post', postRoutes);
app.use('/api/users', usersRoutes);
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
