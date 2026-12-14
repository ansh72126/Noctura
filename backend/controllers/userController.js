import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User, { DEFAULT_PROFILE_PIC } from '../models/User.js';
import Post from '../models/Post.js';
import { uploadImage, deleteImage, getUserImagePath } from '../utils/cloudinaryUpload.js';

const userListFields = 'username fullName profilePic';
const isProd = process.env.NODE_ENV === 'production';
const badId = (id) => !mongoose.isValidObjectId(id);
const snapshot = (u) => ({ _id: u._id, followers: u.followers, following: u.following });

export const getUserProfile = async (req, res) => {
    try {
        const { username } = req.params;
        const profileUser = await User.findOne({ username }).select('-password');

        if (!profileUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        const me = req.user._id.toString();
        const isOwner = me === profileUser._id.toString();
        const isFollowing = profileUser.followers.some((id) => id.toString() === me);

        res.status(200).json({
            _id: profileUser._id,
            fullName: profileUser.fullName,
            username: profileUser.username,
            profilePic: profileUser.profilePic || DEFAULT_PROFILE_PIC,
            bio: profileUser.bio,
            followers: profileUser.followers,
            following: profileUser.following,
            isFollowing,
            createdAt: profileUser.createdAt,
            ...(isOwner && { email: profileUser.email }),
        });
    } catch (error) {
        console.log('Error in getUserProfile controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const bio = typeof req.body.bio === 'string' ? req.body.bio : '';

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: { bio } },
            { new: true }
        ).select('-password');

        res.status(200).json(updatedUser);
    } catch (error) {
        console.log('Error in updateProfile controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const uploadProfilePic = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image provided' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (user.profilePicPublicId) {
            await deleteImage(user.profilePicPublicId);
        }

        const publicId = getUserImagePath(user.username, 'profile');
        const result = await uploadImage(req.file.buffer, publicId);

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { profilePic: result.secure_url, profilePicPublicId: result.public_id },
            { new: true }
        ).select('-password');

        res.status(200).json(updatedUser);
    } catch (error) {
        console.log('Error in uploadProfilePic controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const followUser = async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const currentUserId = req.user._id;

        if (badId(targetUserId)) {
            return res.status(400).json({ error: 'Invalid user id' });
        }
        if (targetUserId === currentUserId.toString()) {
            return res.status(400).json({ error: 'You cannot follow yourself' });
        }

        const [targetUser, currentUser] = await Promise.all([
            User.findById(targetUserId).select('_id'),
            User.findById(currentUserId).select('following'),
        ]);
        if (!targetUser) {
            return res.status(404).json({ error: 'User not found' });
        }
        if (currentUser.following.some((id) => id.toString() === targetUserId)) {
            return res.status(400).json({ error: 'Already following this user' });
        }

        await Promise.all([
            User.findByIdAndUpdate(currentUserId, { $addToSet: { following: targetUser._id } }),
            User.findByIdAndUpdate(targetUserId, { $addToSet: { followers: currentUserId } }),
        ]);

        const [updatedTarget, updatedCurrent] = await Promise.all([
            User.findById(targetUserId).select('followers following'),
            User.findById(currentUserId).select('followers following'),
        ]);

        res.status(200).json({
            message: 'Followed successfully',
            isFollowing: true,
            targetUser: snapshot(updatedTarget),
            currentUser: snapshot(updatedCurrent),
        });
    } catch (error) {
        console.log('Error in followUser controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const unfollowUser = async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const currentUserId = req.user._id;

        if (badId(targetUserId)) {
            return res.status(400).json({ error: 'Invalid user id' });
        }
        if (targetUserId === currentUserId.toString()) {
            return res.status(400).json({ error: 'You cannot unfollow yourself' });
        }

        const targetUser = await User.findById(targetUserId).select('_id');
        if (!targetUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        await Promise.all([
            User.findByIdAndUpdate(currentUserId, { $pull: { following: targetUser._id } }),
            User.findByIdAndUpdate(targetUserId, { $pull: { followers: currentUserId } }),
        ]);

        const [updatedTarget, updatedCurrent] = await Promise.all([
            User.findById(targetUserId).select('followers following'),
            User.findById(currentUserId).select('followers following'),
        ]);

        res.status(200).json({
            message: 'Unfollowed successfully',
            isFollowing: false,
            targetUser: snapshot(updatedTarget),
            currentUser: snapshot(updatedCurrent),
        });
    } catch (error) {
        console.log('Error in unfollowUser controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const suggestions = async (req, res) => {
    try {
        const TARGET = 5;
        const me = await User.findById(req.user._id).select('following');
        const meId = String(me._id);
        const mine = new Set((me.following || []).map(String));

        // Never suggest myself or anyone I already follow
        const excludeIds = new Set([meId, ...mine]);

        // Step 1: friends of friends, ranked by Jaccard similarity
        const graphPeople = [];

        if (mine.size > 0) {
            const neighbors = await User.find({ _id: { $in: [...mine] } }).select('username following');

            const candidateIds = new Set();
            neighbors.forEach((n) => {
                n.following?.forEach((id) => {
                    const s = String(id);
                    if (!excludeIds.has(s)) candidateIds.add(s);
                });
            });

            if (candidateIds.size > 0) {
                const people = await User.find({ _id: { $in: [...candidateIds].slice(0, 200) } })
                    .select('username fullName profilePic following followers');

                people.forEach((c) => {
                    const theirs = new Set((c.following || []).map(String));
                    let common = 0;
                    mine.forEach((id) => {
                        if (theirs.has(id)) common += 1;
                    });
                    const union = mine.size + theirs.size - common || 1;

                    const followerSet = new Set((c.followers || []).map(String));
                    const followedBy = neighbors
                        .filter((n) => followerSet.has(String(n._id)))
                        .map((n) => n.username);

                    graphPeople.push({
                        _id: c._id,
                        username: c.username,
                        fullName: c.fullName,
                        profilePic: c.profilePic,
                        commonNeighbors: common,
                        jaccard: common / union,
                        followedBy: followedBy.slice(0, 2),
                    });
                });
            }
        }

        graphPeople.sort((a, b) => b.jaccard - a.jaccard || b.commonNeighbors - a.commonNeighbors);
        const top = graphPeople.slice(0, TARGET);

        // Step 2: fill remaining slots with truly random users
        const remaining = TARGET - top.length;
        if (remaining > 0) {
            top.forEach((g) => excludeIds.add(String(g._id)));
            const randomPeople = await User.aggregate([
                { $match: { _id: { $nin: [...excludeIds].map((id) => new mongoose.Types.ObjectId(id)) } } },
                { $sample: { size: remaining } },
                { $project: { username: 1, fullName: 1, profilePic: 1 } },
            ]);
            return res.json([...top, ...randomPeople]);
        }

        res.json(top);
    } catch (error) {
        console.error('Error in suggestions controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getFollowers = async (req, res) => {
    try {
        if (badId(req.params.userId)) {
            return res.status(400).json({ error: 'Invalid user id' });
        }
        const user = await User.findById(req.params.userId).populate('followers', userListFields);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(user.followers);
    } catch (error) {
        console.log('Error in getFollowers controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getFollowing = async (req, res) => {
    try {
        if (badId(req.params.userId)) {
            return res.status(400).json({ error: 'Invalid user id' });
        }
        const user = await User.findById(req.params.userId).populate('following', userListFields);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(user.following);
    } catch (error) {
        console.log('Error in getFollowing controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const changePassword = async (req, res) => {
    try {
        const { newPassword, confirmPassword } = req.body;

        if (!newPassword || !confirmPassword) {
            return res.status(400).json({ error: 'Please fill in all fields' });
        }
        if (newPassword !== confirmPassword) {
            return res.status(400).json({ error: 'Passwords do not match' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters long' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        await User.findByIdAndUpdate(req.user._id, { password: hashedPassword });

        res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
        console.log('Error in changePassword controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const userPosts = await Post.find({ user: userId });
        const postIds = userPosts.map((p) => p._id);

        // Cloudinary cleanup: a failed image delete should not block account deletion
        const publicIds = [
            user.profilePicPublicId,
            ...userPosts.map((p) => p.imgPublicId),
        ].filter(Boolean);
        await Promise.allSettled(publicIds.map((id) => deleteImage(id)));

        if (postIds.length > 0) {
            await Post.deleteMany({ user: userId });
            await User.updateMany(
                { likedPosts: { $in: postIds } },
                { $pull: { likedPosts: { $in: postIds } } }
            );
        }

        await Post.updateMany({ likes: userId }, { $pull: { likes: userId } });
        await Post.updateMany({ 'comments.user': userId }, { $pull: { comments: { user: userId } } });
        await User.updateMany(
            { $or: [{ followers: userId }, { following: userId }] },
            { $pull: { followers: userId, following: userId } }
        );

        await User.findByIdAndDelete(userId);

        res.clearCookie('jwt', {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? 'none' : 'lax',
        });
        res.status(200).json({ message: 'Account deleted successfully' });
    } catch (error) {
        console.log('Error in deleteAccount controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};