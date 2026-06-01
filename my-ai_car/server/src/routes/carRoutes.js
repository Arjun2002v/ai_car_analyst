//Define the routes for the backend 

const express = require("express")
const upload = require("../config/multer")

const routes = express.Router();

//Image Upload Api

routes.post("/upload", upload.single("image"), (req, res) => {
    res.status(200).json({ message: "File Uploaded SuccessFully", file: req.file })
})


module.exports = routes