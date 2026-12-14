import express from 'express';
import { protectRoute } from '../middleware/protectRoute.js';
import upload from '../middleware/multer.js';
import {
    createPost,
    deletePost,
    getAllPosts,
    getUserPosts,
    getPostLikes,
    likeUnlikePost,
    updatePost,
    getPostComments,
    createComment,
    deleteComment,
} from '../controllers/postController.js';

const router = express.Router();

// Post CRUD routes
router.get('/all', protectRoute, getAllPosts);
router.get('/user/:userId', protectRoute, getUserPosts);
router.post('/create', protectRoute, upload.single('image'), createPost);
router.post('/like/:id', protectRoute, likeUnlikePost);
router.get('/:id/likes', protectRoute, getPostLikes);
router.put('/:id', protectRoute, upload.single('image'), updatePost);
router.delete('/:id', protectRoute, deletePost);

// Comment routes
router.get('/:postId/comments', protectRoute, getPostComments);
router.post('/:postId/comments', protectRoute, createComment);
router.delete('/:postId/comments/:commentId', protectRoute, deleteComment);

export default router;