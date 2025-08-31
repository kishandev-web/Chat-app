import http from 'http';
import express from 'express'
import { Server } from "socket.io"
import Message from '../models/message.model.js';
import User from '../models/auth.model.js';
import jwt from 'jsonwebtoken';

const app = express()

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: 'http://localhost:5173' } })



io.on('connection', async (socket) => {


  const token = socket?.handshake?.headers['jwt'];

  if (!token) {

    socket.disconnect(true);
    return;
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch (error) {
    console.log('Invalid token', error.message)
    socket.disconnect(true)
  }

  const userId = decoded?.userId;
  console.log('user connected', socket.id)



  // Register socket
  await User.findByIdAndUpdate(userId, { socketId: socket.id });

  // Disconnect
  socket.on("disconnect", async () => {
    await User.findOneAndUpdate({ socketId: socket.id }, { socketId: null });
    console.log("User disconnected:", socket.id);
  });

  // Send message
  socket.on('sendMessage', async (data) => {
    try {
      const newMessage = new Message({
        senderId: userId,
        receiverId: data.receiverId,
        text: data.text,
        image: data.image,
        read: false,
      });
      const savedMessage = await newMessage.save();

      // Send to receiver if online
      const receiver = await User.findById(data.receiverId);
      if (receiver?.socketId) {
        io.to(receiver.socketId).emit('messageResponse', savedMessage);
      }


    } catch (error) {
      console.error("Error saving message:", error);
    }

    // const reciver = await User.findOne({ _id: receiveId });
    // io.to(reciver?.socketId).emit('receiveMessage', data)

    // io.to(data.receiveId).emit('receive_message', data)
  });


});




export { app, server, io }