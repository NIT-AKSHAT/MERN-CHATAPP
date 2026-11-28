import express from "express";
import "dotenv/config";
import  connectDB  from "./lib/db.js";
import User from "./models/user.module.js"
import { clerkMiddleware } from '@clerk/express'
import cors from cors

const app=express();
const PORT=process.env.PORT;

app.get('/',function(req,res){
    res.status(200).send("hi");
});

app.use(express.json());
app.use(cors({origin:FRONTEND_URL, credentials:true}));
app.use(clerkMiddleware());

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
};

startServer();