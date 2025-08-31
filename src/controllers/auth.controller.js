import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import User from '../models/auth.model.js';
import { generateToken } from "../lib/utlis.js";
import cloudinary from "../lib/cloudinary.js";




export const createuser = async (req, res) => {
  try {
    const { fullName, email, password, profilePic } = req.body;
    if (!fullName || !password || !email) return res.status(400).json({ msg: "All fields are required" });
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "user already exist" })
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = new User({ fullName, email, password: hashedPassword, profilePic: req.file?.path });
    const savedUser = await user.save();
    // const token = jwt.sign({ id: savedUser._id }, process.env.JWT_SECRET);
    const accessToken = await generateToken(savedUser._id, res);
    res.status(201).json({ status: "success", accessToken, data: savedUser })
  } catch (error) {
    res.status(500).json({ status: "fail", error: error.message })
  }
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: "All field are required" })
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "user not exist" })
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "invalid credential" })
    const accessToken = await generateToken(user._id, res)
    res.status(200).json({ msg: "login successfully", accessToken, data: user })
  } catch (error) {
    res.status(500).json({ err: error.message });
  }

}
export const logout = async (req, res) => {
  try {
    // res.cookie("jwt", "", { maxAge: 0 })

    res.status(200).json({ msg: "logout successfully" })
  } catch (error) {
    res.status(400).json({ err: error })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const profilePic = req.file?.path
    console.log(req.file)
    const userId = req.user._id;
    if (!profilePic) return res.status(400).json({ msg: "Profile pic is required" })
    const uploadResponse = await cloudinary.uploader.upload(profilePic);

    const updateuser = await User.findByIdAndUpdate(userId, { profilePic: uploadResponse.secure_url }, { new: true })

    res.status(200).json(updateuser)
  } catch (error) {
    res.status(400).json(error)
  }
}


export const checkAuth = (req, res) => {
  try {
    console.log("::::::::::::::::::::::::hello:::::::::::::::::::")
    res.status(200).json(req.user);
  } catch (error) {
    console.log("Error in checkAuth controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// export const checkAuth = async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id).select("-password");
//     res.status(200).json(user);
//   } catch (error) {
//     res.status(401).json({ msg: "Unauthorized" });
//   }
// };
