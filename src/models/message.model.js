import mongoose from "mongoose"
import User from "./auth.model.js";


export const messageSchema = mongoose.Schema({
  senderId: {
    type: mongoose.Types.ObjectId,
    ref: User,
    required: true
  },
  receiverId: {
    type: mongoose.Types.ObjectId,
    ref: User,
    required: true
  },
  image: String,
  text: String,
  read: {
    type: Boolean,
    default: false
  }

},
  { timestamps: true }

)

const Message = mongoose.model('Message', messageSchema);
export default Message;
