import mongoose from 'mongoose';

// Comments are embedded in the Post document. A reply stores its direct parent
// in `parentCommentId`; top-level comments have `parentCommentId: null`.
const commentSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    parentCommentId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null,
    },
    // No default: comments created before this field existed fall back to their _id timestamp.
    createdAt: {
        type: Date,
    },
});

const postSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        text: {
            type: String,
        },
        img: {
            type: String,
            default: '',
        },
        imgPublicId: {
            type: String,
            default: '',
        },
        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        }],
        comments: [
            {
                text: {
                    type: String,
                    required: true,
                },
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                    required: true,
                },
            },
        ],
    },
    { timestamps: true }
);

const Post = mongoose.model('Post', postSchema);

export default Post;
