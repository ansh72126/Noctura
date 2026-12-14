import express from 'express';
import { protectRoute } from '../middleware/protectRoute.js';
import {
    getUserProfile,
    updateProfile,
    uploadProfilePic,
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    suggestions,
    changePassword,
    deleteAccount,
} from '../controllers/userController.js';
import upload from '../middleware/multer.js';

const router = express.Router();

router.get('/suggestions', protectRoute, suggestions);
router.get('/profile/:username', protectRoute, getUserProfile);
router.put('/profile', protectRoute, updateProfile);
router.put('/profile-pic', protectRoute, upload.single('image'), uploadProfilePic);
router.put('/change-password', protectRoute, changePassword);
router.delete('/account', protectRoute, deleteAccount);
router.post('/follow/:userId', protectRoute, followUser);
router.delete('/unfollow/:userId', protectRoute, unfollowUser);
router.get('/:userId/followers', protectRoute, getFollowers);
router.get('/:userId/following', protectRoute, getFollowing);

export default router;
