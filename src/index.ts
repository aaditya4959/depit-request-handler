import express from "express";
import dotenv from "dotenv";

dotenv.config();



const app = express();


app.listen(3001, () => {
    console.log("Request Handler is running on port 3001");
})