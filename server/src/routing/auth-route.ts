import { Router } from "express";
import { authenticate,requireRole } from "../middleware/auth";
import { autoLogin,login,logout,userActive } from "../controllers/authController";

const router = Router();

router.post("/login",login);
router.post("/auto-login",autoLogin);
router.post("/logout",logout);
router.get("/userActive",authenticate,userActive);

router.get("/admin/dashboard",authenticate,requireRole("admin"), (_req, res) => {
    res.json({message: "Hello Admin"});
});

export default router;