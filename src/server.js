import express from 'express';
import dotenv from 'dotenv';
import cors from "cors";
import cookieParser from "cookie-parser"
import authRouter from './routes/auth.route.js';
import messageRouter from './routes/message.route.js';
import commentRouter from './routes/comment.route.js';
import postRouter from './routes/post.route.js'
import { connectDB } from './lib/db.js';
import { app, server, io } from './lib/socket.js';
// const app = express();
dotenv.config();
app.use(cors())
connectDB()
app.use(express.json());
app.use(express.static('public'))

app.use(cookieParser())
app.use('/api/user', authRouter)
app.use('/api/message', messageRouter);
app.use('/api/post', postRouter)
app.use('/api/comment', commentRouter)

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log("server is running in PORT " + PORT)


})
