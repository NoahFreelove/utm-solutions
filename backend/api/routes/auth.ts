import express from "express";
import {register, login, me, logout, verifyEmail, resendVerificationCode} from "../controllers/auth_controller.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/verify", verifyEmail);
router.post("/resend_verification_code", resendVerificationCode);
router.post("/logout", logout);
router.get("/me", me);

export default router;
