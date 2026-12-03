import express from "express";
import "dotenv/config";
import  connectDB  from "./lib/db.js";
import User from "./models/user.module.js"
import { clerkMiddleware } from '@clerk/express'
import cors from "cors"
import fs from "fs"
import path from "path"
import clerkWebhook from "./webhooks/clerk.webhook.js"
import authRoutes from "./routes/auth.route.js"
import messageRoutes from "./routes/message.route.js"
import { app, server } from "./lib/socket.js";

const PORT=process.env.PORT || 3001;
// Optional: only needed if the frontend is served from a different origin.
// When unset (same-origin monolith on Render), allow the request origin.
const FRONTEND_URL=process.env.FRONTEND_URL || true;


const publicDir=path.join(process.cwd(),"public");

app.use(cors({origin:FRONTEND_URL, credentials:true}));
// Webhook needs the raw body (Svix signature), so mount it before express.json()
app.use("/api/webhooks/clerk",express.raw({type:"application/json"}),clerkWebhook)
app.use(express.json());
app.use(clerkMiddleware());
app.get("/api/health",(req,res)=>res.json({ok:true}));
app.use("/api/auth",authRoutes);
app.use("/api/messages",messageRoutes);


if(fs.existsSync(publicDir)){
  app.use(express.static(publicDir));

  app.get("/{*any}",function(req,res,next){
    res.sendFile(path.join(publicDir,"index.html"),(err)=>next(err));
  })
}

const startServer = async () => {
  try {
    for (const name of ["MONGO_URL","CLERK_SECRET_KEY","CLERK_PUBLISHABLE_KEY"]) {
      if (!process.env[name]) console.warn(`WARNING: ${name} is not set in backend/.env - the app will not work without it`);
    }
    await connectDB();
    const userCount = await User.countDocuments();
    console.log(`Users in database: ${userCount}${userCount === 0 ? " (run 'npm run db:seed' to add sample users)" : ""}`);
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
};

startServer();