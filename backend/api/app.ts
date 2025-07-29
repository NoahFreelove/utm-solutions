import express from "express";
import type { Application, Request, Response } from "express";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import postRoutes from "./routes/post.js";
import commentRoutes from "./routes/comment.js";
import solutionRoutes from "./routes/solution.js";
import projectRoutes from "./routes/project.js";
import chatbotRoutes from "./routes/chatbot.js";
import searchRoutes from "./routes/search.js";
import { verifyToken } from "./middleware/auth.js";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middleware/error.js";
import path from 'path';
import { fileURLToPath } from 'url';
// @ts-ignore
import cors from 'cors';
import notificationRoutes from "./routes/notifications.js";
import reportRoutes from "./routes/report.js";
import chatroomRoutes from "./routes/chatroom.js";
import adminRoutes from "./routes/admin.js";

const app: Application = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, '../../../frontend/my-react-app/dist')));

app.use(cors({
  origin: 'http://localhost:5173', // we need to adjust this later when deploying
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());
app.use(verifyToken);

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/post', postRoutes);
app.use('/api/comment', commentRoutes);
app.use('/api/solution', solutionRoutes);
app.use('/api/project', projectRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chatbot', chatbotRoutes)
app.use('/api/search', searchRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/chatroom', chatroomRoutes);
app.use('/api/admin', adminRoutes);

app.get(/(.*)/, (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../../../frontend/my-react-app/dist/index.html'));
});

app.use(errorHandler);

export default app;
