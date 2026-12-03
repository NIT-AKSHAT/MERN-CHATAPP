import { getAuth } from "@clerk/express";
import { ensureUser } from "../lib/ensureUser.js"

export async function protectRoute(req,res,next){
    try{
        const {userId}=getAuth(req)

        if(!userId){
            res.status(401).json({ message: "Unauthorized"});
            return;
        }

        // creates the MongoDB profile on first request if the webhook has not synced it
        const user=await ensureUser(userId);

        req.user=user;
        next();

    }catch(error){
        console.error("Error in protectRoute middleware:",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
}