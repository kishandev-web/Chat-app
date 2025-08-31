import express from 'express';
import { checkAuth, createuser, login, logout, updateProfile } from '../controllers/auth.controller.js'
import { protectRoute } from '../midddleware/auth.middleware.js';
import { profileMulter } from "../midddleware/multer.js";
const router = express.Router();


router.post('/signup', profileMulter, createuser)
router.post('/login', login)
router.post('/logout', logout)
router.post('/upload', profileMulter, updateProfile)
router.put('/update-profile', profileMulter, protectRoute, updateProfile)
router.get('/check', protectRoute, checkAuth)


export default router;