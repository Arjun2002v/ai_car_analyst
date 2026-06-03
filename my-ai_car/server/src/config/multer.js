const multer = require("multer");
const path = require("path");

// Store uploaded files on the server's disk instead of keeping them in memory.
const storage = multer.diskStorage({
    // Specify the folder where uploaded car images should be saved.
    destination: (req, file, cb) => {
        cb(null, "uploads/car-images");
    },

    // Generate a unique filename using the current timestamp.
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}${path.extname(file.originalname)}`);
    },
});

//Export the multer middleware 

const upload = multer({ storage })
module.exports = upload
