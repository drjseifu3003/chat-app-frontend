// Shared TypeScript types for the application

export interface User {
  id: string
  email: string
  name: string
  picture: string
  isOnline: boolean
  lastSeen?: string
}

export interface Message {
  id: string
  content: string
  senderId: string
  recipientId?: string
  chatId: string
  createdAt: string
  sender?: User
}

export interface Chat {
  id: string
  user?: User
  isAI?: boolean
}

export interface SocketEvents {
  // Client to Server
  "user:online": (data: { userId: string }) => void
  "message:send": (message: Message) => void

  // Server to Client
  "users:online": (userIds: string[]) => void
  "message:received": (message: Message) => void
  connect: () => void
  disconnect: () => void
  connect_error: (error: Error) => void
}
