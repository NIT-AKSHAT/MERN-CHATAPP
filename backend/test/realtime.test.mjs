// Real-time test: real socket.io server + real sendMessage controller/route/auth,
// MongoDB and Clerk's user API stubbed. Run: npm run test:realtime
import crypto from "node:crypto";

const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
process.env.CLERK_JWT_KEY = publicKey.export({ type: "spki", format: "pem" });
process.env.CLERK_SECRET_KEY = "sk_test_" + "a".repeat(40);
process.env.CLERK_PUBLISHABLE_KEY = "pk_test_" + Buffer.from("test-app.clerk.accounts.dev$").toString("base64");
const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const header = b({ alg: "RS256", typ: "JWT", kid: "ins_test", cat: "cl_B7d4PD111AAA" });
const payload = b({ sub: "clerk_sender", sid: "s1", iat: now, nbf: now - 5, exp: now + 600, iss: "https://test-app.clerk.accounts.dev" });
const sig = crypto.sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), privateKey).toString("base64url");
const TOKEN = `${header}.${payload}.${sig}`;

const { clerkMiddleware } = await import("@clerk/express");
const { io: connect } = await import("socket.io-client");
const { app, server } = await import("../src/lib/socket.js");
const { default: express } = await import("express");
const { default: User } = await import("../src/models/user.module.js");
const { default: Message } = await import("../src/models/message.model.js");
const { default: messageRoutes } = await import("../src/routes/message.route.js");

User.findOne = async () => ({ _id: "u_sender", clerkId: "clerk_sender" });
Message.prototype.save = async function () { this._id = "m1"; return this; };

app.use(express.json());
app.use(clerkMiddleware());
app.use("/api/messages", messageRoutes);

const PORT = 4666;
const url = `http://localhost:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok) => { console.log(ok ? "PASS" : "FAIL", name); if (!ok) failed++; };

await new Promise((r) => server.listen(PORT, r));
const open = (userId) => new Promise((res) => {
  const s = connect(url, { query: { userId }, transports: ["websocket"] });
  s.online = [];
  s.received = [];
  s.on("getOnlineUsers", (ids) => (s.online = ids));
  s.on("newMessage", (m) => s.received.push(m));
  s.on("connect", () => res(s));
});
const send = (to, text) =>
  fetch(`${url}/api/messages/send/${to}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

// 1. basic: receiver online + gets message live
const sender = await open("u_sender");
const receiver = await open("u_receiver");
await sleep(150);
check("receiver is listed online for sender", sender.online.includes("u_receiver"));
const r1 = await send("u_receiver", "hello");
await sleep(150);
check("send returns 201", r1.status === 201);
check("receiver gets newMessage live", receiver.received.length === 1 && receiver.received[0].text === "hello");

// 2. page refresh: new socket connects BEFORE the old one's disconnect is processed
const receiver2 = await open("u_receiver");
receiver.close();
await sleep(200);
check("receiver still online after reconnect", sender.online.includes("u_receiver"));
await send("u_receiver", "after refresh");
await sleep(150);
check("receiver gets message after reconnect", receiver2.received.some((m) => m.text === "after refresh"));

// 3. second tab of same user: both tabs receive
const tab2 = await open("u_receiver");
await send("u_receiver", "two tabs");
await sleep(150);
check("both tabs receive", receiver2.received.some((m) => m.text === "two tabs") && tab2.received.some((m) => m.text === "two tabs"));

// 4. user fully leaves -> offline
receiver2.close(); tab2.close();
await sleep(200);
check("offline after all tabs close", !sender.online.includes("u_receiver"));

sender.close();
console.log(failed ? `${failed} FAILED` : "ALL PASSED");
process.exit(failed ? 1 : 0);
