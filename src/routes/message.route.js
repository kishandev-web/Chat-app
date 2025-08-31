import express from "express"
import { protectRoute } from "../midddleware/auth.middleware.js";
import { getChatHistory, sidebarUsers } from "../controllers/message.controller.js";
const router = express.Router();

router.get('/users', protectRoute, sidebarUsers)
router.get("/:id", protectRoute, getChatHistory)
// router.post('/send/:id', protectRoute, sendMessage)

export default router;

