import express from 'express';
import { protectRoute } from '../midddleware/auth.middleware.js';
import { createPost, postLikeUnLike, postCreateComment, postListing, getCommentOnPost, getLikesOnPost, repostPost } from "../controllers/post.controller.js"
const router = express.Router();

router.post('/create-post', protectRoute, createPost);
router.post('/post-comment/:id', protectRoute, postCreateComment);


router.post('/post-like/:id', protectRoute, postLikeUnLike);
// router.post('/post-unlike/:id', protectRoute, postUnLike)


router.post('/get-posts', protectRoute, postListing)
router.post('/get-post-comments/', protectRoute, getCommentOnPost)
router.post('/get-post-likes', protectRoute, getLikesOnPost)

router.post('/repost/:id', protectRoute, repostPost)
export default router;


