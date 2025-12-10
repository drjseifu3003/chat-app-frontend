# Shipper Chat - Real-time Chat Application

A modern, real-time chat application built with Next.js, featuring WebSocket communication, Google OAuth authentication, and AI-powered chat assistance.

## Features

- **Google OAuth Authentication**: Secure sign-in with Google accounts
- **Real-time Messaging**: Instant message delivery using WebSocket (Socket.IO)
- **Online/Offline Status**: Live user presence indicators
- **AI Chat Assistant**: Integrated OpenAI-powered chatbot
- **Modern UI**: Clean, responsive design with dark mode support
- **Optimistic Updates**: Instant UI feedback with background synchronization
- **Redux State Management**: Centralized state with RTK Query for API calls

## Tech Stack

### Frontend
- **Next.js 16**: React framework with App Router
- **TypeScript**: Type-safe development
- **Redux Toolkit**: State management
- **RTK Query**: API data fetching and caching
- **Socket.IO Client**: WebSocket communication
- **Tailwind CSS v4**: Utility-first styling
- **shadcn/ui**: UI component library
- **@react-oauth/google**: Google authentication

### Backend (Required)
Your Node.js backend should provide:
- **Express/Node.js**: REST API server
- **Socket.IO**: WebSocket server
- **Prisma**: Database ORM
- **PostgreSQL**: Database
- **OpenAI API**: AI chat integration
- **JWT**: Token-based authentication

## Getting Started

### Prerequisites
- Node.js 18+
- Your Node.js backend server running
- Google OAuth credentials
- OpenAI API key (for backend)

### Environment Variables

Create a `.env.local` file in the frontend root:

\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
\`\`\`

### Installation

\`\`\`bash
# Install dependencies
npm install

# Run development server
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Project Structure

\`\`\`
├── app/
│   ├── api/ai/chat/          # AI chat API route
│   ├── chat/                 # Chat page
│   ├── layout.tsx            # Root layout with providers
│   ├── page.tsx              # Login page
│   └── globals.css           # Global styles
├── components/
│   ├── auth/
│   │   └── LoginPage.tsx     # Google OAuth login
│   ├── chat/
│   │   ├── ChatLayout.tsx    # Main chat layout
│   │   ├── UserList.tsx      # User list with search
│   │   ├── ChatArea.tsx      # User-to-user chat
│   │   └── AIChatArea.tsx    # AI chat interface
│   └── ui/                   # shadcn/ui components
├── lib/
│   ├── redux/
│   │   ├── store.ts          # Redux store configuration
│   │   ├── hooks.ts          # Typed Redux hooks
│   │   ├── api/
│   │   │   └── apiSlice.ts   # RTK Query API definitions
│   │   └── slices/
│   │       ├── authSlice.ts  # Authentication state
│   │       ├── chatSlice.ts  # Chat state
│   │       └── socketSlice.ts # WebSocket state
│   ├── providers/
│   │   ├── ReduxProvider.tsx # Redux provider wrapper
│   │   └── AuthProvider.tsx  # Auth restoration
│   └── socket/
│       └── socketService.ts  # Socket.IO client service
└── hooks/
    └── use-socket.ts         # Socket connection hook
\`\`\`

## Key Features Explained

### Authentication Flow
1. User clicks "Continue with Google" on login page
2. Google OAuth popup handles authentication
3. Frontend sends token to backend `/auth/google`
4. Backend validates token, creates/updates user in database
5. Backend returns JWT token and user data
6. Frontend stores token in localStorage and Redux
7. Token is used for API authentication and Socket.IO connection

### Real-time Messaging
1. WebSocket connection established on chat page load
2. Messages sent via REST API and Socket.IO simultaneously
3. Optimistic UI updates show messages immediately
4. Socket.IO broadcasts messages to recipient in real-time
5. Background API sync ensures data consistency

### AI Chat Integration
1. User sends message to AI Assistant
2. Frontend calls `/api/ai/chat` route
3. Backend forwards to OpenAI API
4. AI response streamed back to user
5. Conversation history maintained in component state

## Backend API Requirements

Your Node.js backend should implement these endpoints:

### Authentication
- `POST /auth/google` - Validate Google token, return JWT + user

### Users
- `GET /users` - Get all users

### Messages
- `GET /messages/:chatId` - Get messages for a chat
- `POST /messages` - Send a new message

### AI
- `POST /ai/chat` - Send message to AI, get response

### WebSocket Events
**Client → Server:**
- `user:online` - Notify server user is online
- `message:send` - Send message to recipient

**Server → Client:**
- `users:online` - Broadcast online user IDs
- `message:received` - Deliver new message

## Deployment

### Frontend (Vercel)
\`\`\`bash
# Deploy to Vercel
vercel

# Or connect your GitHub repo for automatic deployments
\`\`\`

### Environment Variables on Vercel
Add these in your Vercel project settings:
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_SOCKET_URL`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`

### Backend
Deploy your Node.js backend to a service like:
- Railway
- Render
- Heroku
- DigitalOcean

Ensure your backend is configured for CORS to allow requests from your frontend domain.

## Future Enhancements

**Suggested features to add:**

1. **File Uploads**: Share images, documents
2. **Message Reactions**: Like, love, emoji reactions
3. **Read Receipts**: See when messages are read
4. **Typing Indicators**: Show when someone is typing
5. **Group Chats**: Multi-user conversations
6. **Voice Messages**: Record and send audio
7. **Video Calls**: WebRTC integration
8. **Search Messages**: Full-text search in conversations
9. **Message Editing**: Edit sent messages
10. **Dark/Light Theme Toggle**: User preference
11. **Push Notifications**: Browser notifications
12. **User Status Messages**: Custom status text
13. **Message Threads**: Reply to specific messages
14. **Markdown Support**: Rich text formatting
15. **Code Syntax Highlighting**: For developer chats

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
