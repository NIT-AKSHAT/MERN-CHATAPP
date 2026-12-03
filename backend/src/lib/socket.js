import express from "express";
import "dotenv/config";
import http from "http";
import { Server } from "socket.io-client";


const app = express();
const server = http.createServer(app);
const io = new Server(server,{
    cors:{
        origin:process.env.FRONTEND_URL || true,
        methods:["GET","POST"],
        credentials:true
    }
});

function getReceiverSocketId(receiverId) {
    return onlineUsers[receiverId] || null;
}

const onlineUsers = {};
io.on("connection", (socket) => {
    const userid=socket.handshake.query.userid;
    if(userid){
        onlineUsers[userid]=socket.id;
    }
    // telling my new client , what were all the online users
    io.emit("online-users", onlineUsers);

    socket.on("disconnect", () => {
        if(userid){
            delete onlineUsers[userid];
        }
        // telling everyone that a user logged out
        io.emit("user-disconnected", userid);
    });
});

export {app, server, io, onlineUsers, getReceiverSocketId};