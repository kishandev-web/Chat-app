import mongoose from "mongoose";
import User from "./auth.model.js";
import Post from "./post.model.js";

export const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Types.ObjectId, ref: User },
  postId: { type: mongoose.Types.ObjectId, ref: Post },
  content: String,
}, { timestamps: true });
const Comment = mongoose.model("Comment", commentSchema);
export default Comment;
