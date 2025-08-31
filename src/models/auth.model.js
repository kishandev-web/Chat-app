import mongoose from "mongoose";

const authSchema = new mongoose.Schema({
  fullName: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, minlength: 6 },
  profilePic: { type: String, default: "" },
  socketId: { type: String, default: null }

}, { timestamps: true });
const User = mongoose.model('User', authSchema)
export default User;
