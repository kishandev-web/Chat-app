import Like from '../models/like.model.js';
import Post from '../models/post.model.js'
import Comment from '../models/comment.model.js'
import { Types } from 'mongoose';
import User from '../models/auth.model.js';


export const createPost = async (req, res) => {
  try {
    const userId = req.user._id;
    console.log(":::::userId", userId)
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: "Post Comment are required" })
    const post = new Post({ userId, content });
    const savedPost = await post.save();
    console.log(":::::::saved", savedPost)
    res.status(201).json({ status: "success", data: savedPost })
  } catch (error) {
    console.log("Error in createPost", error.message)
    res.status(500).json({ status: "fail", error: 'Internal Server error ' })
  }
}


export const postCreateComment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: postId } = req.params;
    console.log('createComment running')
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: "content is required" })
    const comment = new Comment({ userId, postId, content });
    const savedComment = await comment.save();
    res.status(201).json({ status: "success", data: savedComment })
  } catch (error) {
    console.log(error.message, "error in Comment")
    res.status(500).json({ status: "fail", error: "Internal Server Error" })
  }

}

export const postLikeUnLike = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: postId } = req.params;

    const post = await Post.findById(postId);
    if (!post) return res.status(400).json({ message: "Post not found" })

    const existingLike = await Like.findOne({ userId, postId })
    let like;


    if (existingLike) {
      like = await Like.findOneAndDelete({ userId, postId })
      return res.status(200).json({ status: "success", message: "Post Unliked successfully" })
    }
    else {
      like = new Like({ userId, postId })
      await like.save();
      return res.status(201).json({ status: "success", message: "post like successfully", data: like })
    }
  } catch (error) {
    console.log(error.message, "error in like")
    res.status(500).json({ status: "fail", error: "Internal Server Error" })
  }
}


// export const postListing = async (req, res) => {
//   try {

//     const posts = await Post.find().populate('userId', { fullName: 1, email: 1 })
//     console.log(posts);
//     const postData = await Promise.all(
//       posts.map(async (post) => {
//         const likeCount = await Like.countDocuments({ postId: post._id });
//         const commentCount = await Comment.countDocuments({ postId: post._id })
//         const comment = await Comment.find({ postId: post._id })

//         console.log("::::::::LIKE COUNT ", likeCount)

//         console.log("::::::::::comment", comment)
//         return {
//           _id: post._id,
//           content: post.content,
//           userId: post.userId,
//           likeCount,
//           commentCount,
//           comment,
//         }
//       })
//     )
//     // res.status(200).json({ status: "success", data: post })
//     res.status(200).json({ status: "success", data: postData });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ status: "error", message: "Server error", error: error.message });
//   }
// }


export const postListing = async (req, res) => {
  try {

    const { limit = 10, page = 1, search = "" } = req.body;
    console.log("::::::::::::::::req.body", req.body)
    const skip = (page - 1) * limit;
    // const commentObj = comment ? new mongoose.Types.ObjectId(comment) : null
    const posts = await Post.aggregate([
      // {
      //   $match: {
      //     // ...(search && { content: { $regex: search, $options: "i" } });

      //     $or: [
      //       { content: { $regex: search, $options: "i" } },
      //       // { "users": { $elemMatch: { fullName: { $regex: search, $options: "i" } } } }

      //       // { "users.fullName": { $regex: search, $options: "i" } }
      //     ]
      //   }
      // },
      {
        $lookup: {
          from: "comments",
          localField: '_id',//yeh jis per aggregation laga ra hu(matalab post.aggregate =>post per laga raha hu) uski means post is id post mein toh default hogi hi
          foreignField: "postId",//  foreign(comments) ki woh key jo post(localfield ) mein ho   =>//ismein yeh dekhna hai ki post doc ka konsa key match karta hai
          as: "comments"
          // jaise post mein post id id toh default hai lakin forein wale mein post ka kya milega postId key milega
        }
      },
      {
        $lookup: {
          from: "likes",
          localField: '_id',
          foreignField: "postId",
          as: 'likes'
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: '_id',
          as: "users",

          // pipeline: [{
          //   $match: { fullName: { $regex: search, $options: "i" } }

          // }]
        }

      },
      {
        $unwind: {
          path: "$users",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $addFields: {
          fullName: "$users.fullName"
        }
      },

      {
        $match: {
          $or: [
            { content: { $regex: search, $options: "i" } },
            { fullName: { $regex: search, $options: "i" } }
          ]
        }
      },
      // ...(search ? [
      //   {
      //     $match: {
      //       $expr: {
      //         $or: [
      //           { $gt: [{ $size: "$users" }, 0] },
      //           //  { $eq: ["$content", { $regexMatch: search, $options: "i" }] },
      //           {
      //             $regexMatch: { input: "$content", regex: search, options: "i" }
      //           },
      //           {
      //             $regexMatch: { input: "$content", regex: search, options: "i" }
      //           },

      //         ]
      //       }
      //     }
      //   }
      // ] : []),

      {
        $project: {
          content: 1,
          users: {
            _id: 1,
            fullName: 1
          },
          createdAt: 1,
          likeCount: { $size: '$likes' },
          commentCount: { $size: '$comments' }
        }
      },
      {
        $facet: {
          data: [{ $skip: parseInt(skip) }, { $limit: parseInt(limit) }, { $sort: { createdAt: -1 } }],
          totalDoc: [{ $count: "count" }]
        }
      },

    ])
    const totalDoc = posts[0]?.totalDoc[0]?.count || 0;
    res.status(200).json({ data: posts, page: parseInt(page), limit: parseInt(limit), totalDoc: totalDoc })

  } catch (error) {
    res.status(500).json({ status: "error", message: "Server error", error: error.message });
  }
}


// export const postUnLike = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const { id: postId } = req.params;
//     const like = Like.findOneAndDelete({ userId, postId });
//     if (!like) return res.status(400).json({ message: "postLike not found" })
//     res.status(200).json({ status: "success", message: "Post Unliked successfully" })
//   } catch (error) {
//     console.log(error.message, "error in postUnLike");
//     res.status(500).json({ error: error.message })
//   }
// }




// pagination
// searching user,content(post)
//  user ka detail
// sorting
//
// ///////////////////////////
//   with query (find) ////
// ///////////////////////////
// export const getCommentOnPost = async (req, res) => {
//   try {
//     const { postId, search = '', limit = 10, page = 1 } = req.body
//     const skip = (page - 1) * limit
//     const query = { postId }
//     if (!postId) return res.status(400).json({ message: "postId id  required" })

//     if (search) {
//       query.content = { $regex: search, $options: "i" }
//     }
//     const comments = await Comment.find(query).populate("userId", { fullName: 1 }).sort({ sort: 1 }).skip(skip).limit(limit)


//     console.log(comments)
//     res.status(200).json(comments)
//   } catch (error) {
//     res.status(500).json({ status: "error", message: "Server error", error: error.message });
//   }
// }

// export const getLikesOnPost = async (req, res) => {
//   try {
//     const { postId, search = "" } = req.body;
//     const query = { postId };
//     // if (search) {
//     //   // query.content = { $regex: search, $options: "i" }
//     // }
//     const likes = await Like.find({ postId }).populate("userId", { fullName: 1, email: 1 })
//     console.log("::::::likes", likes);
//     res.status(200).json(likes)
//   } catch (error) {
//     res.status(500).json({ status: "error", message: "Server error", error: error.message });
//   }


// }

// ///////////////////////////
// with aggregation /////
// ///////////////////////////

export const getCommentOnPost = async (req, res) => {
  try {

    const { postId, search = '', limit = 10, page = 1 } = req.body;
    const skip = (page - 1) * limit
    const comment = await Comment.aggregate([
      {
        $match: {
          postId: new Types.ObjectId(postId),
          content: { $regex: search, $options: "i" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      {
        $project: {
          postId,
          content: 1,
          user: {
            _id: 1,
            fullName: 1
          },
          createdAt: 1,

        }

      },
      {
        $facet: {
          data: [{ $skip: parseInt(skip) }, { $limit: parseInt(limit) }, { $sort: { createdAt: -1 } }],
          totalDoc: [{ $count: "count" }]
        }
      }

    ])

    const totalDoc = comment[0]?.totalDoc[0]?.count || 0
    res.status(200).json({ data: comment, page: parseInt(page), totalDoc })

  } catch (error) {
    res.status(500).json({ status: "error", message: "Server error", error: error.message });
  }
}

export const getLikesOnPost = async (req, res) => {
  try {

    const { postId, limit = 10, page = 1 } = req.body;
    const skip = (page - 1) * limit
    const like = await Like.aggregate([
      {
        $match: {
          postId: new Types.ObjectId(postId)
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: '_id',
          as: "user"
        },
      },
      {
        $project: {
          postId,
          user: {
            _id: 1,
            fullName: 1
          },
          createdAt: 1
        }
      },
      {
        $facet: {
          data: [{ $skip: parseInt(skip) }, { $limit: parseInt(limit) }, { $sort: { createdAt: -1 } }],
          totalDoc: [{ $count: "count" }]
        }
      }
    ])
    res.status(200).json({ data: like[0].data, total: like[0].totalDoc[0].count || 0 })
  } catch (error) {
    res.status(500).json({ status: "error", message: "Server error", error: error.message });
  }
}


export const repostPost = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: postId } = req.params;

    console.log(":::::::::::::postid", postId)

    const originalPost = await Post.findById(postId);
    console.log(originalPost)
    if (!originalPost) return res.status(404).json({ msg: "post not found" });

    const alreadyRepost = await findOne({ userId, originalPost })

    // if (originalPost.originalPost) {
    //   return res.status(400).json({ message: "user already repost" })
    // }
    const repost = new Post({ userId, originalPost: postId, content: originalPost?.content })

    const savedRePost = await repost.save();
    console.log("::::::::savedPost:::::", savedRePost)
    res.status(200).json(savedRePost)


  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error })
  }
}