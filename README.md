<div align="center">

# 💬 Real-Time Chat App

**Connect. Chat. Stay in sync.**

A modern full-stack messaging application powered by MERN, Socket.IO and Clerk.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![ImageKit](https://img.shields.io/badge/ImageKit-1769FF?style=for-the-badge)

[Features](#-features) • [Architecture](#-architecture) • [Getting Started](#-getting-started) • [Connect](#-connect-with-me)

</div>

---

## ✨ Overview

A real-time chat application built to explore how modern full-stack applications work — from authentication and persistent data to bidirectional communication and containerization.

Instead of building another basic CRUD application, I wanted to understand how different technologies work together to create a real-world messaging experience.

<!-- Add your application screenshot here:
![Application Preview](./screenshots/chat-app.png)
-->

## 🚀 Features

| Feature | Description |
| :--- | :--- |
| ⚡ Real-time messaging | Instant communication powered by Socket.IO |
| 🔐 Authentication | User authentication managed by Clerk |
| 👥 User management | User data stored in MongoDB |
| 💾 Persistent messages | Database-backed message storage |
| 🎨 Custom wallpapers | Personalize the chat experience |
| 🖼️ Image integration | Image management using ImageKit |
| 🐳 Containerization | Docker-based application packaging |

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-time communication | Socket.IO |
| Authentication | Clerk |
| Media | ImageKit |
| Infrastructure | Docker |

## 🏗️ Architecture

```mermaid
flowchart LR
    A[React Client] <-->|REST API| B[Express Server]
    A <-->|Socket.IO| B
    B <-->|Mongoose| C[(MongoDB)]
    A <--> D[Clerk]
    B <--> D
```

REST APIs handle request-response operations, while Socket.IO maintains a connection for real-time events. MongoDB provides persistent storage and Clerk handles authentication.

## ⚙️ Getting Started

### 01 — Prerequisites

- Node.js and npm
- MongoDB database
- Clerk account
- ImageKit account
- Docker (optional for local development)

### 02 — Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=3000
MONGO_URL=your_mongodb_connection_string
FRONTEND_URL=http://localhost:5173
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
```

### 03 — Frontend setup

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside `frontend/`:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

### 04 — Run the application

Start the frontend and backend in separate terminals using the scripts defined in their respective `package.json` files (typically `npm run dev`). Configure any additional API, webhook and ImageKit variables required by the implementation.

> [!IMPORTANT]
> Never commit `.env` files, database credentials or secret keys to GitHub.

## 🧠 What I Learned

- Building and integrating a complete MERN application.
- Understanding persistent socket connections, events and real-time communication.
- Designing REST APIs and Express middleware.
- Integrating third-party authentication with Clerk.
- Working with MongoDB, Mongoose, CORS and environment variables.
- Packaging full-stack applications using Docker.

## 🤝 Connect With Me

I'm documenting my journey of becoming a better developer by learning, building and shipping projects.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/akshat-awasthi-092736273/)
[![X](https://img.shields.io/badge/Follow_on_X-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/AKSHAT_coder)

---

<div align="center">

**Learn. Build. Ship. Repeat.**

If you found this project interesting, consider giving it a ⭐.

</div>
