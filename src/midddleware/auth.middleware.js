import jwt from 'jsonwebtoken';
import User from '../models/auth.model.js';


export const protectRoute = async (req, res, next) => {
  try {
    const token = req.headers['token'];
    // console.log(token)
    if (!token) return res.status(401).json({ msg: "Unauthorized-No token provided" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    // console.log({ decoded })
    if (!decoded) return res.status(404).json({ msg: "Unauthorized- invalied token" });
    const user = await User.findById(decoded.userId).select('-password')
    if (!user) return res.status(401).json({ msg: "user not found" });

    req.user = user;
    next()
  } catch (error) {
    res.status(500).json({ msg: "server error" })
  }

}