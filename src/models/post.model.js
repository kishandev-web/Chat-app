import mongoose from "mongoose";
import User from "./auth.model.js";

export const postSchema = new mongoose.Schema({
  userId: { type: mongoose.Types.ObjectId, ref: User },
  content: { type: String, required: true },
  originalPost: { type: mongoose.Types.ObjectId, default: null }
}, { timestamps: true });

const Post = mongoose.model("Post", postSchema);

export default Post;