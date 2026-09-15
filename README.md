# E-Talk | Real-Time Chat Application

A modern, production-grade real-time chat application built with **React**, **JavaScript**, **Tailwind CSS**, **REST API**, and **WebSockets (Socket.IO)**.

---

## 🚀 Quick Start

### 1. Start Both Backend & Frontend Concurrently

From the project root:

```bash
npm run dev
```

This starts:
- **Backend Server**: [http://localhost:5000](http://localhost:5000) (Express REST API + Socket.IO)
- **Frontend Client**: [http://localhost:5173](http://localhost:5173) (Vite React + Tailwind CSS)

---

## 👥 Demo Accounts (1-Click Fast Switching)

You can log in with standard credentials or use the **1-Click Demo Quick Sign-in** cards on the login screen or header dropdown:

| User | Email | Role | Password |
|---|---|---|---|
| **Demo Admin** | `admin@example.com` | E-Talk System Administrator | `password123` |
| **Suriya Sivakumar** | `suriya@example.com` | Product Designer & Creative Lead | `password123` |
| **Joseph Vijay** | `vijay@example.com` | Senior Core Systems Engineer | `password123` |
| **Vikram** | `vikram@example.com` | Operations & Security Lead | `password123` |
| **Aishwarya** | `aishwarya@example.com` | Cloud Architect & Data Strategist | `password123` |
| **Ramika Sen** | `ramika@example.com` | Strategic Director & Policy Lead | `password123` |

> 💡 **Tip for Testing Real-Time Sync**: Open two separate browser tabs or use the header **Demo Fast Switcher** dropdown to effortlessly switch between users in real-time. Watch typing indicators, message delivery, read receipts, and reactions update live without page reloads!

---

## ✨ Key Features

### 1. Real-Time Messaging with WebSockets
- Full-duplex messaging powered by WebSocket / Socket.IO.
- Instant delivery without requiring a page refresh.
- Automated fallback and reconnect sync.

### 2. Optimistic UI Updates & Error Handling
- Messages appear instantly in the chat thread upon clicking Send with a `sending` clock status.
- Reconciled with unique server message ID upon acknowledgment.
- Failed messages display a visible retry action banner and cancel option.

### 3. Presence & Online/Offline Tracking
- Dynamic presence tracking on socket connection and disconnection.
- Colored indicator dots (green for online, gray for offline).
- Formatted last seen status (*"Active now"*, *"Last seen 5m ago"*, *"Last seen yesterday"*).

### 4. Live Typing Indicators
- Typing indicators triggered dynamically as users type.
- Debounced broadcast to prevent socket flooding.
- Animated bouncing-dots bubble in the chat thread and sidebar preview.

### 5. Message Delivery & Read Receipts
- Visual status indicators for outgoing messages:
  - 🕒 **Sending** (optimistic clock icon)
  - ✔ **Sent** (single checkmark)
  - ✔✔ **Delivered** (double gray checkmarks)
  - ✔✔ **Read** (double blue checkmarks when recipient opens the chat)

### 6. Message Actions
- **Reply**: Quoting an existing message with thumbnail preview; clicking jumps to the quoted message with highlight animation.
- **Edit**: Inline message editing for own messages, marked with an `(edited)` badge.
- **Delete**: Soft-delete (*"This message was deleted"*) with confirmation dialog.
- **Copy**: One-click copy message text to clipboard with toast notification.
- **Emoji Reactions**: Interactive emoji reaction bar (👍, ❤️, 😂, 😮, 😢, 🔥) with live counters and tooltips.

### 7. Media & Document Sharing
- Attach images and documents up to 25 MB.
- Live upload progress bar simulation with percentage readout.
- Fullscreen Image Lightbox modal with zoom and direct download.
- Document previews showing file type icon, name, and formatted file size.

### 8. Infinite Scroll & Cursor Pagination
- Smooth infinite scrolling upward for past messages.
- Preserves scroll position seamlessly upon prepending earlier message history.
- Floating "Scroll to Bottom" button with new message indicator pill.

### 9. Debounced Search
- Debounced search across conversation titles and message snippets in the sidebar.
- In-chat message search bar with match count and previous/next navigation buttons.

### 10. Responsive Design & Dark/Light Mode
- Modern dark mode palette with indigo accents and glassmorphism.
- Light mode support with one-click theme switcher.
- Responsive mobile drawer layout transitioning between sidebar and active chat view.

### 11. WebSocket Reconnection Handling
- Visual Reconnection Banner alerting the user when connection is lost.
- Countdown timer for reconnection attempts.
- "Retry Now" button for instant manual reconnection.

---

## 🛠️ Architecture & Tech Stack

```
chat-app/
├── server/
│   ├── index.js             # Express + Socket.IO server setup
│   ├── routes/              # Auth, conversations, messages, upload, search
│   ├── socket/              # WebSocket handlers (presence, typing, receipts, reactions)
│   ├── store/               # In-memory database with pre-seeded users and messages
│   └── test_e2e.js          # Automated end-to-end integration test suite
├── client/
│   ├── src/
│   │   ├── components/      # Modular UI components (auth, sidebar, chat, modals, common)
│   │   ├── context/         # Auth, Chat, Socket, and Theme contexts
│   │   ├── hooks/           # useDebounce, useLocalStorage, useSound
│   │   ├── utils/           # sound.js (Web Audio API chime), date.js, helpers.js
│   │   ├── App.jsx          # Application root with layout and auth gates
│   │   └── index.css        # Tailwind CSS and custom animations
│   ├── vite.config.js       # Vite build configuration with proxy
│   └── tailwind.config.js   # Tailwind custom theme configuration
└── package.json             # Monorepo concurrent start scripts
```
