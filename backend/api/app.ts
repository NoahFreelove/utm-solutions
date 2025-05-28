import express from "express";
import type { Application, Request, Response } from "express";

const app: Application = express();
const PORT: number = 3001;

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
    res.status(200).send("Hello from the OPS Brainworks API!");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
    