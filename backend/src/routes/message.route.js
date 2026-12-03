import express from "express"
import { getUsers } from "../controllers/message.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";
import {getConversations,getMessages,sendMessage} from "../controllers/message.controller.js"
import {upload} from "../middlewares/upload.middleware.js"

const router=express.Router()


router.get("/users",protectRoute,getUsers);
router.get("/conversations",protectRoute,getConversations);
router.get("/messages/:id",protectRoute,getMessages);
router.post("/messages",protectRoute,sendMessage);
router.post("/send/:id",protectRoute,upload.single("image"),sendMessage);

export default router