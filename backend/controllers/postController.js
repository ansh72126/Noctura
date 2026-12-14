import Post from '../models/Post.js';
import User from '../models/User.js';
import { uploadImage, deleteImage, getUserImagePath } from '../utils/cloudinaryUpload.js';

export const createPost = async (req, res) => {
    try {
        const { text } = req.body;
        const userId = req.user._id;
        const username = req.user.username;

        if (!text?.trim() && !req.file) {
            return res.status(400).json({ error: 'Post must have text or an image' });
        }

        let img = '';
        let imgPublicId = '';

        if (req.file) {
            const publicId = getUserImagePath(username, 'post');
            const result = await uploadImage(req.file.buffer, publicId);
            img = result.secure_url;
            imgPublicId = result.public_id;
        }

        const newPost = new Post({
            user: userId,
            text: text?.trim() || '',
            img,
            imgPublicId,
        });

        await newPost.save();
        await newPost.populate({ path: 'user', select: '-password' });

        res.status(201).json(newPost);
    } catch (error) {
        console.log('Error in createPost controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .populate({ path: 'user', select: '-password' })
            .populate({ path: 'comments.user', select: '-password' });

        res.status(200).json(posts);
    } catch (error) {
        console.log('Error in getAllPosts controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getUserPosts = async (req, res) => {
    try {
        const { userId } = req.params;

        const posts = await Post.find({ user: userId })
            .sort({ updatedAt: -1 })
            .populate({ path: 'user', select: '-password' })
            .populate({ path: 'comments.user', select: '-password' });

        res.status(200).json(posts);
    } catch (error) {
        console.log('Error in getUserPosts controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const likeUnlikePost = async (req, res) => {
    try {
        const userId = req.user._id;
        const { id: postId } = req.params;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        if (post.user.toString() === userId.toString()) {
            return res.status(400).json({ error: 'You cannot like your own post' });
        }

        const userLikedPost = post.likes.includes(userId);

        if (userLikedPost) {
            await Post.updateOne({ _id: postId }, { $pull: { likes: userId } });
            await User.updateOne({ _id: userId }, { $pull: { likedPosts: postId } });

            const updatedLikes = post.likes.filter((id) => id.toString() !== userId.toString());
            res.status(200).json({ message: 'Post unliked successfully', likes: updatedLikes });
        } else {
            post.likes.push(userId);
            await User.updateOne({ _id: userId }, { $push: { likedPosts: postId } });
            await post.save();

            res.status(200).json({ message: 'Post liked successfully', likes: post.likes });
        }
    } catch (error) {
        console.log('Error in likeUnlikePost controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const updatePost = async (req, res) => {
    try {
        const { text, removeImage } = req.body;
        const { id: postId } = req.params;
        const username = req.user.username;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ error: 'You are not authorized to edit this post' });
        }

        const updates = { text: text?.trim() || '' };

        if (req.file) {
            if (post.imgPublicId) await deleteImage(post.imgPublicId);
            const publicId = getUserImagePath(username, 'post');
            const result = await uploadImage(req.file.buffer, publicId);
            updates.img = result.secure_url;
            updates.imgPublicId = result.public_id;
        } else if (removeImage === 'true') {
            if (post.imgPublicId) await deleteImage(post.imgPublicId);
            updates.img = '';
            updates.imgPublicId = '';
        } else if (!text?.trim() && !post.img) {
            return res.status(400).json({ error: 'Post must have text or an image' });
        }

        const updatedPost = await Post.findByIdAndUpdate(
            postId,
            { $set: updates },
            { new: true, timestamps: true }
        ).populate({ path: 'user', select: '-password' });

        res.status(200).json(updatedPost);
    } catch (error) {
        console.log('Error in updatePost controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getPostLikes = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id).populate('likes', 'username fullName profilePic');

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        res.status(200).json(post.likes);
    } catch (error) {
        console.log('Error in getPostLikes controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ error: 'You are not authorized to delete this post' });
        }

        if (post.imgPublicId) await deleteImage(post.imgPublicId);

        await Post.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Post deleted successfully' });
    } catch (error) {
        console.log('Error in deletePost controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// ---------- COMMENT HANDLERS ----------
export const getPostComments = async (req, res) => {
    try {
        const { postId } = req.params;
        const post = await Post.findById(postId).populate({ path: 'comments.user', select: '-password' });
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        res.status(200).json(post.comments);
    } catch (error) {
        console.log('Error in getPostComments controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const createComment = async (req, res) => {
    try {
        const { postId } = req.params;
        const { text, parentCommentId } = req.body;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({ error: 'Comment text is required' });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        // Validate comment text length (max 500 chars per schema)
        if (text.trim().length > 500) {
            return res.status(400).json({ error: 'Comment text exceeds maximum length' });
        }

        const comment = {
            text: text.trim(),
            user: req.user._id,
            parentCommentId: parentCommentId || null,
            createdAt: new Date(),
        };

        post.comments.push(comment);
        await post.save();

        // Populate the user for the newly created comment
        const populatedPost = await Post.findById(postId).populate({ path: 'comments.user', select: '-password' });
        const newComment = populatedPost.comments.find(c => c._id.equals(comment._id));
        res.status(201).json(newComment);
    } catch (error) {
        console.log('Error in createComment controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const deleteComment = async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        const commentIndex = post.comments.findIndex(c => c._id.equals(commentId));
        if (commentIndex === -1) {
            return res.status(404).json({ error: 'Comment not found' });
        }

        const comment = post.comments[commentIndex];
        if (comment.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Not authorized to delete this comment' });
        }

        post.comments.splice(commentIndex, 1);
        await post.save();
        res.status(200).json({ message: 'Comment deleted' });
    } catch (error) {
        console.log('Error in deleteComment controller: ', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};