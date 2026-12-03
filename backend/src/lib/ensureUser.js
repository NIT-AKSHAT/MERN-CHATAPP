import { clerkClient } from "@clerk/express";
import User from "../models/user.module.js";

/**
 * Returns the MongoDB user for a Clerk user id, creating it on first sight.
 *
 * Users used to be created only by the Clerk webhook, which cannot reach
 * localhost - so the signed-in user never existed in MongoDB and every
 * protected route returned 404 ("no users"). Provisioning on first request
 * makes the app work with or without the webhook.
 */
export async function ensureUser(clerkId) {
  const existing = await User.findOne({ clerkId });
  if (existing) return existing;

  const clerkUser = await clerkClient.users.getUser(clerkId);

  const email =
    clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress ??
    clerkUser.emailAddresses?.[0]?.emailAddress ??
    `${clerkId}@no-email.local`;

  const fullName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
    clerkUser.username ||
    email.split("@")[0];

  try {
    return await User.findOneAndUpdate(
      { clerkId },
      { clerkId, email, fullName, profilePic: clerkUser.imageUrl ?? "" },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
  } catch (error) {
    // two requests raced to create the same user - the other one won
    if (error?.code === 11000) {
      const user = await User.findOne({ clerkId });
      if (user) return user;
    }
    throw error;
  }
}
