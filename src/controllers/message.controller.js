import Message from "../models/message.model.js";
import User from "../models/auth.model.js";
import mongoose, { Types } from "mongoose";
import { read } from "fs";
import { match } from "assert";


export const sidebarUsers = async (req, res) => {
  try {
    const logInUserId = req.user._id;
    const filterUser = await User.find({ _id: { $ne: logInUserId } }).select('-password')
    res.status(200).json(filterUser);
  } catch (error) {
    console.log("error in sidebaruser", error.message);
    res.status(500).json({ error: 'Internal server error' })
  }
}
// export const getChatHistory = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const { id: otherUserId } = req.params;
//     console.log(userId)
//     const messages = await Message.find({
//       $or: [
//         { senderId: userId, receiverId: otherUserId },
//         { senderId: otherUserId, receiverId: userId }
//       ]
//     }).sort({ createdAt: 1 });

//     res.status(200).json(messages);
//   } catch (error) {
//     res.status(500).json({ msg: "Error fetching messages", error: error.message });
//   }
// };

// FOR PAGINATION
// const page=page*1||1;
// const limit=limit*1||10;
// const skip=(page-1)*limit;

// const getPaginatedMessages = async (userId, otherUserId, sort, limit = 10, skip, order, page = 1) => {

//   const totalMessages = await Message.countDocuments({
//     $or: [{ senderId: userId, receiverId: new Types.ObjectId(otherUserId) },
//     { receiverId: userId, senderId: new Types.ObjectId(otherUserId) }
//     ]
//   })
//   console.log(totalMessages);

//   const message = await Message.aggregate([
//     {
//       $match: {
//         $or: [{ senderId: userId, receiverId: new Types.ObjectId(otherUserId) },
//         { receiverId: userId, senderId: new Types.ObjectId(otherUserId) }
//         ]
//       }
//     },
//     // { $sort: { [sort]: parseInt(order) } },
//     { $sort: { [sort]: order === "asc" ? 1 : (order === "desc" ? -1 : 1) } },
//     { $skip: skip || (page - 1) * limit },
//     { $limit: parseInt(limit) }
//   ])

//   const totalPages = Math.ceil(totalMessages / limit);
//   const prePage = page > 1 ? page - 1 : null;
//   const nextPage = page < totalPages ? page + 1 : null
//   return {
//     data: message,
//     totalPages,
//     prePage,
//     nextPage
//   }
// }



// export const getChatHistory = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const { id: otherUserId } = req.params

//     const { sort, limit, skip, order, page } = req.body;

//     const helper = await getPaginatedMessages(userId, otherUserId, sort, limit, order, page)

//     console.log("::::::::RESPONE:::::::", helper)
//     res.status(200).json(helper);

//   } catch (error) {
//     res.status(500).json({ msg: "Error fetching messages", error: error.message });
//   }
// }


const AddPagination = (totalDocsCount, page = 1, limit) => {

  const totalMessages = Math.ceil(totalDocsCount / limit);
  console.log("::::::::::::", totalMessages)
  console.log(limit)
  const currentPage = page || 1;
  const prevPage = currentPage > 1 ? currentPage - 1 : null;
  const nextPage = currentPage < totalMessages ? currentPage + 1 : null;
  return ({ currentPage, nextPage, prevPage, totalMessages })
}

export const getChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: otherUserId } = req.params

    const { sort = 1, limit = 10, skip = 0, page } = req.body;
    console.log(limit)
    const message = await Message.aggregate([{
      $match: {
        $or: [
          { senderId: userId, receiverId: new Types.ObjectId(otherUserId) },
          { senderId: new Types.ObjectId(otherUserId), receiverId: userId }
        ]
      }
    },
    {
      $facet: {
        data: [{ $skip: parseInt(skip) }, { $limit: parseInt(limit) }],
        totalDocsCount: [{ $count: "total" }]
      }
    }
    ])

    const totalDocsCount = message[0].totalDocsCount[0]?.total || 0;
    console.log(totalDocsCount)
    const { currentPage, prevPage, nextPage } = AddPagination(totalDocsCount, page, limit)

    res.status(200).json({ data: message, currentPage, prevPage, nextPage })
  } catch (error) {
    res.status(500).json({ msg: "Error fetching messages", error: error.message });
  }
}



// export const createMessage = async (req, res) => {
//   try {
//     const { senderId, receiverId, text, image } = req.body;
//     console.log(req.body)
//     if (!senderId || !receiverId) return res.status(400).json({ msg: "something went wrong" });

//     const message = new Message({ senderId: new mongoose.Types.ObjectId(senderId), receiverId: new mongoose.Types.ObjectId(receiverId), text, image });
//     const savedMessage = await message.save();
//     res.status(201).json({ msg: 'success', data: savedMessage })
//   } catch (error) {
//     res.status(401).json({ msg: 'fail', error: error.Message })
//   }

// }

// export const sendMessage = async (req, res) => {
//   try {
//     const { text, image, read } = req.body;
//     const { id: receiverId } = req.params;
//     const senderId = req.user._id;
//     if (!receiverId || (!text && !image)) {
//       return res.status(400).json({ msg: "Text or image is required" });
//     }
//     const newMessage = new Message({ senderId, receiverId, text, image, read })
//     const savedMessage = await newMessage.save();
//     res.status(200).json({ msg: "msg sent successfully", data: savedMessage })
//   } catch (error) {
//     console.log("error in sendmessage controller", error.Message)
//     res.status(500).json({ error: 'Internal server error' })
//   }

// }




// const messages = await Message.aggregate([
//   {
//     $match: {
//       $or: [
//         { senderId: userId, receiverId: new Types.ObjectId(otherUserId) },
//         { receiverId: userId, senderId: new Types.ObjectId(otherUserId) }
//       ]
//     }
//   },
//   { $sort: { [sort]: parseInt(order) } },
//   {
//     $facet: {
//       data: [{ $skip: parseInt(skip) }, { $limit: parseInt(limit) }],
//       totalDocCount: [{ $count: 'count' }]
//     }
//   }

// ]);