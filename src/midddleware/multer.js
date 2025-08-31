import multer from "multer"

// const uploadImg = multer({ dest: 'src/public/' })

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'src/public/'); // Directory to store uploaded files
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + '-' + file.originalname); // e.g. 1624578376.png
  }
});
const uploadImg = multer({ storage: storage })
export const profileMulter = uploadImg.single('profilePic')