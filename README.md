# CampusCode

**React · Tailwind CSS · Express · MongoDB · Socket.IO · Cloudinary**

A student developer community where a hackathon project can become a discussion, a bookmarked reference or a verified portfolio entry. Students publish work and follow peers. Moderators can pin posts and verify projects.

[Open the demo](https://campuscode-frontend.onrender.com) · [Run locally](#run-locally) · [Browse the API](backend/src/app.js)

## From a project to a conversation

1. **Publish.** Add a GitHub repository, live demo, video, tags and up to five images. Other formats include blogs, questions, discussions, interview experiences, achievements and hackathons.
2. **Discover.** Browse a personalized feed, search by topic, explore trending posts or save a project for later. The feed loads in pages and handles retries and duplicate items.
3. **Discuss.** Comment, like a post or follow its author. Socket.IO delivers updates while the notifications API lets users revisit activity and mark it as read.
4. **Track contributions.** Community activity contributes to reputation, badge unlocks and leaderboard rankings. Students can check their own rank alongside top contributors.

## How a notification reaches the right student

The same HTTP server handles Express requests and Socket.IO connections. During the socket handshake the backend verifies the JWT in the cookie, reads the user ID and joins a room named `user:<id>`.

```mermaid
flowchart TD
    A["React app"] -->|REST| B["Express routes"]
    B --> C["MongoDB"]
    B --> D["Cloudinary uploads"]
    B --> E["Brevo email"]
    A -->|Cookie handshake| F["Socket.IO"]
    F --> G["User room"]
    G -->|Live updates| A
```

| Area | Features | Read the source |
| --- | --- | --- |
| Accounts | Registration, email verification, password reset, avatar updates and account deletion | [API setup](backend/src/app.js) |
| Publishing | Create, edit, delete, save and search posts | [Post routes](backend/src/routes/post.route.js) |
| Notifications | Live delivery, inbox, read status and deletion | [Socket setup](backend/src/socket/socket.js) · [Inbox routes](backend/src/routes/notification.route.js) |
| Moderation | Dashboard statistics, user management, post removal, pinning and project verification | [Admin routes](backend/src/routes/admin.route.js) |

## Run locally

Use Node.js, npm and a MongoDB connection. Configure Cloudinary for image uploads and SMTP for email verification and password recovery. Keep service credentials in the backend.

**Terminal 1 · API**

```powershell
git clone https://github.com/Yuvraj0904/CampusCode.git
cd CampusCode/backend
npm install
Copy-Item .env.example .env
```

Fill in the [backend template](backend/.env.example). For local development, use port `3000` and set `CLIENT_URL` to `http://localhost:5173`. Add your database URI, JWT secret, SMTP and Cloudinary settings. Then run `npm run dev`.

**Terminal 2 · Web app** — start in the cloned repository root.

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The [frontend template](frontend/.env.example) points the API at `http://localhost:3000/api` and the socket client at `http://localhost:3000`. Open the URL printed by Vite.

## Try it with two accounts

Publish a project in one browser profile. In a second profile, sign in as a different student and comment on the post. Check the author’s notification inbox, mark the event as read and refresh the page to check the saved state.

[Frontend dependencies](frontend/package.json) · [Backend dependencies](backend/package.json) · [Server entry point](backend/server.js)
