//Global routes for all the backend

const express = require("express");
const carRoutes = require("../src/routes/carRoutes")
const path = require("path")

const app = express()


// Make it possible for the front-end to send in JSON format
app.use(express.json());

//Routes for the apis

app.use("/api/cars", carRoutes)

// Makes the image accessible 
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);



app.listen(5000);