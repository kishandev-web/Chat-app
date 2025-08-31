import Comment from "../models/comment.model.js";


export const createComment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: postId } = req.params;
    console.log('createComment running')
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: "content is required" })
    const comment = new Comment({ userId, postId, content });
    const SavedComment = await comment.save();
    res.status(201).json({ status: "success", data: SavedComment })
  } catch (error) {
    console.log(error.message, "error in Comment")
    res.status(500).json({ status: "fail", error: "Internal Server Error" })
  }

}