import express from 'express';
import { createComment } from '../controllers/comment.controller.js';
import { protectRoute } from '../midddleware/auth.middleware.js';

const router = express.Router();

router.post('/:id', protectRoute, createComment)

export default router;
