# CampusCode

> A full-stack developer community platform built for students to share projects, discuss technical topics, collaborate, and grow through a reputation and gamification system.

[![Live Demo](https://img.shields.io/badge/Live-Demo-success)](https://campuscode-frontend.onrender.com)
[![Frontend](https://img.shields.io/badge/Frontend-React-blue)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-Node.js-green)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/Database-MongoDB-brightgreen)](https://www.mongodb.com/)
[![Deployment](https://img.shields.io/badge/Deployed-Render-purple)](https://render.com/)

---

## Live Demo

**CampusCode:**  
https://campuscode-frontend.onrender.com

---

## Overview

CampusCode is a full-stack developer community platform designed specifically for students and aspiring developers.

Users can create and share technical posts, discuss programming topics, showcase projects, interact with other developers, follow users, earn reputation points, unlock badges, and participate in a competitive leaderboard.

The platform also includes an administration system for moderation and management.

The project was built from scratch using the MERN stack with real-time communication, cloud media storage, authentication, authorization, notifications, gamification, and production deployment.

---

## Features

### Authentication & Account Management

- User registration and login
- JWT-based authentication
- HTTP-only authentication cookies
- Password hashing with bcrypt
- Email verification
- Forgot password functionality
- Password reset through email
- Protected routes
- Account deletion
- Profile management
- Avatar upload

### Posts

Users can create different types of posts:

- Project
- Blog
- Interview
- Achievement
- Hackathon
- Question
- Discussion

Post features include:

- Create posts
- Edit posts
- Delete posts
- Multiple image uploads
- GitHub links
- Live demo links
- YouTube links
- Tags
- Like / unlike
- Save / unsave
- Comments
- View tracking
- Share functionality

### Community & Social Features

- Follow users
- Unfollow users
- Followers / following lists
- User profiles
- User search
- Post search
- Explore page
- Trending posts
- Trending topics
- Personalized feed

### Comments

- Add comments
- Edit comments
- Delete comments
- Comment counts
- Nested interaction support
- Optimistic UI updates

### Notifications

Real-time notifications for activities such as:

- Likes
- Comments
- Follows
- Badge achievements
- Other community interactions

Notifications are delivered using Socket.IO.

### Reputation & Gamification

CampusCode includes a reputation system where users earn points through community activity.

Examples include:

- Creating posts
- Receiving likes
- Receiving comments
- Other platform activities

The system automatically:

- Updates reputation points
- Calculates leaderboard positions
- Checks badge requirements
- Awards badges
- Generates badge notifications

### Leaderboard

Users can compete through a points-based leaderboard.

Features:

- Ranked users
- Total points
- User position
- Personal rank
- Top contributors

### Admin Dashboard

Administrators can manage the platform through a protected dashboard.

Admin functionality includes:

- Platform statistics
- User management
- User search
- Ban / unban users
- Post management
- Delete posts
- Pin posts
- Project verification
- Moderation controls

### Feed & Pagination

The home feed includes:

- Paginated API requests
- Load more functionality
- Skeleton loading states
- Duplicate prevention
- Retry handling
- Stale request protection
- Responsive post cards

### Responsive UI

CampusCode is designed to work across:

- Desktop
- Tablet
- Mobile

The interface includes:

- Responsive navigation
- Mobile navigation drawer
- Responsive cards
- Responsive modals
- Loading skeletons
- Empty states
- Error states

---

# Tech Stack

## Frontend

- React
- React Router
- JavaScript
- Tailwind CSS
- Vite
- Axios
- Lucide React
- Socket.IO Client

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Socket.IO
- Express Validator
- Multer
- Nodemailer
- Helmet
- CORS
- Express Rate Limit
- Compression

## Cloud & Services

- MongoDB Atlas
- Cloudinary
- Brevo SMTP
- Render

---

# Architecture

```text
                         ┌─────────────────────┐
                         │      User           │
                         │  Browser / Mobile   │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │   React Frontend    │
                         │                     │
                         │ React + Vite        │
                         │ Tailwind CSS        │
                         │ React Router        │
                         │ Axios               │
                         │ Socket.IO Client    │
                         └──────────┬──────────┘
                                    │
                         REST API + WebSocket
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │   Express Backend   │
                         │                     │
                         │ Authentication      │
                         │ Posts               │
                         │ Comments            │
                         │ Users               │
                         │ Notifications       │
                         │ Leaderboard         │
                         │ Admin               │
                         └──────┬──────┬───────┘
                                │      │
                 ┌──────────────┘      └───────────────┐
                 ▼                                     ▼
       ┌──────────────────┐                   ┌──────────────────┐
       │    MongoDB       │                   │    Socket.IO     │
       │                  │                   │                  │
       │ Users            │                   │ Real-time        │
       │ Posts            │                   │ notifications    │
       │ Comments         │                   │ events           │
       │ Notifications    │                   └──────────────────┘
       │ Point History    │
       │ Badges           │
       └──────────────────┘

                 ┌──────────────────┐
                 │    Cloudinary    │
                 │                  │
                 │ Post images      │
                 │ Profile images   │
                 └──────────────────┘

                 ┌──────────────────┐
                 │   Brevo SMTP     │
                 │                  │
                 │ Verification     │
                 │ Password reset   │
                 └──────────────────┘
