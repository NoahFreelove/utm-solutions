import express from "express";
import {register, login, me, logout, verifyEmail} from "../controllers/auth_controller.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/verify", verifyEmail);
router.post("/logout", logout);
router.get("/me", me);

export default router;
