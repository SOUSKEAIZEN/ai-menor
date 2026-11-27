import { Router } from "express";
import { getMe, login, logout, registrationDisabled } from "../controllers/authController";
import { authenticate } from "../middleware/authMiddleware";
import { loginRateLimiter } from "../middleware/rateLimitMiddleware";

const router = Router();

router.post("/login", loginRateLimiter, login);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);
router.post("/register", registrationDisabled);

export default router;
