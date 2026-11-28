import mongoose from "mongoose";

async function connectDB(){
    try{
        const mongoURL=process.env.MONGO_URL

        if(!mongoURL){
            throw new Error("MONGO_URL is required")
        }

        const conn=await mongoose.connect(mongoURL);


        console.log("MongoDB connected",conn.connection.host);
    }catch(error){
        console.error("MongoDB connection error:",error.message);
        process.exit(1)

        // 1-> failed
        // 0->success.
    }
}

export default connectDB;