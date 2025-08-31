import mongoose from "mongoose";
import User from "./auth.model.js";
import Post from "./post.model.js";

const likeSchema = new mongoose.Schema({
  userId: { type: mongoose.Types.ObjectId, ref: User, required: true },
  postId: { type: mongoose.Types.ObjectId, ref: Post, required: true }
}, { timestamps: true })

const Like = mongoose.model("Like", likeSchema);

export default Like;