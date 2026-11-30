import express from "express";
import User from "../models/user.module.js";
import { verifyWebhook } from "@clerk/express/webhooks";

const router = express.Router();

router.post("/", async (req, res) => {

    const signingSecret = process.env.SIGNING_SECRET;

    if (!signingSecret) {
        return res.status(503).json({
            message: "Webhook secret is not provided"
        });
    }

    let event;

    try {
        event = await verifyWebhook(req, { signingSecret });
    } catch (error) {
        return res.status(400).json({
            message: "Webhook verification failed"
        });
    }

    const { type, data } = event;

    try {
        if (type === "user.created" || type === "user.updated") {

            const email =
                data.email_addresses?.find(
                    e => e.id === data.primary_email_address_id
                )?.email_address ??
                data.email_addresses?.[0]?.email_address;

            const fullName =
                [data.first_name, data.last_name]
                    .filter(Boolean).join(" ")
                || data.username
                || email?.split("@")[0];

            await User.findOneAndUpdate(
                { clerkId: data.id },
                {
                    clerkId: data.id,
                    email,
                    fullName,
                    profilePic: data.image_url
                },
                {
                    new: true,
                    upsert: true,
                    setDefaultsOnInsert: true
                }
            );
        }

        if (type === "user.deleted") {
            if (data.id) {
                await User.findOneAndDelete({
                    clerkId: data.id
                });
            }
        }

        return res.status(200).json({ received: true });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Database operation failed"
        });
    }
});

export default router;