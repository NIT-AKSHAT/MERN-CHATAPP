// Smoke test: real Express routes + real clerkMiddleware (token verified with a locally
// generated key), with MongoDB and Clerk's user API stubbed. Run: npm run test:smoke
import crypto from "node:crypto";

const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
process.env.CLERK_JWT_KEY = publicKey.export({ type: "spki", format: "pem" });
process.env.CLERK_SECRET_KEY = "sk_test_" + "a".repeat(40);
process.env.CLERK_PUBLISHABLE_KEY = "pk_test_" + Buffer.from("test-app.clerk.accounts.dev$").toString("base64");
const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const header = b({ alg: "RS256", typ: "JWT", kid: "ins_test", cat: "cl_B7d4PD111AAA" });
const payload = b({ sub: "user_clerk_123", sid: "sess_1", iat: now, nbf: now - 5, exp: now + 600, iss: "https://test-app.clerk.accounts.dev" });
const sig = crypto.sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), privateKey).toString("base64url");
const TOKEN = `${header}.${payload}.${sig}`;

const { default: express } = await import("express");
const { clerkMiddleware, clerkClient } = await import("@clerk/express");
const { default: User } = await import("../src/models/user.module.js");
const { default: authRoutes } = await import("../src/routes/auth.route.js");
const { default: messageRoutes } = await import("../src/routes/message.route.js");

// fake DB
const db = [{ _id: "seed1", clerkId: "seed_a", fullName: "Alex", email: "a@x", profilePic: "" },
            { _id: "seed2", clerkId: "seed_b", fullName: "Sam", email: "s@x", profilePic: "" }];
let n = 0;
User.findOne = async (q) => db.find((u) => u.clerkId === q.clerkId) ?? null;
User.findOneAndUpdate = async (q, doc) => { const u = { _id: "me" + ++n, ...doc }; db.push(u); return u; };
User.find = (q) => ({ select: async () => db.filter((u) => u._id !== q._id.$ne).map(({ clerkId, ...r }) => r) });
clerkClient.users.getUser = async (id) => ({ id, firstName: "Akshat", lastName: "A", emailAddresses: [{ id: "e1", emailAddress: "me@x.com" }], primaryEmailAddressId: "e1", imageUrl: "http://img" });

const app = express();
app.use(express.json());
app.use(clerkMiddleware());
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
const s = app.listen(4555, async () => {
  const h = { Authorization: "Bearer " + TOKEN };
  for (const [p, hd] of [["/api/auth/check", {}], ["/api/auth/check", h], ["/api/messages/users", h]]) {
    const r = await fetch("http://localhost:4555" + p, { headers: hd });
    console.log(p, hd.Authorization ? "(signed in)" : "(no token)", r.status, JSON.stringify(await r.json()));
  }
  const ok = db.length === 3;
  console.log(ok ? "PASS: user auto-created and users listed" : "FAIL");
  s.close(); process.exit(ok ? 0 : 1);
});
