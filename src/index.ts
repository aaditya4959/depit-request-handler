import express from "express";
import dotenv from "dotenv";

dotenv.config();



const app = express();

// A global route that can get anything
app.get("/*", (req, res) => {  // there was some update issue with the express 5 beta
    // Unique id to identify the project
    const host = req.hostname;
    console.log(host);
    const id = host.split(".")[0];
    console.log(`Request received for project: ${id}`);

})


app.listen(3001, () => {
    console.log("Request Handler is running on port 3001");
})