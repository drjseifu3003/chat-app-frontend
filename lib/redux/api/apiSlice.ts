import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("token")
      if (token) {
        headers.set("authorization", `Bearer ${token}`)
      }
      return headers
    },
  }),
  tagTypes: ["User", "Message", "Chat"],
  endpoints: (builder) => ({
    // Authentication
    googleLogin: builder.mutation<{ user: User; token: string }, { tokenId: string }>({
      query: (credentials) => ({
        url: "/auth/google",
        method: "POST",
        body: credentials,
      }),
    }),

    // Users
    getUsers: builder.query<User[], void>({
      query: () => "/users",
      providesTags: ["User"],
    }),

    // Messages
    getMessages: builder.query<Message[], { userId: string }>({
      query: ({ userId }) => `/messages/${userId}`,
      providesTags: ["Message"],
    }),

    sendMessage: builder.mutation<Message, { content: string; receiverId: string }>({
      query: (data) => ({
        url: "/messages",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Message"],
    }),

    // AI Chat
    sendAIMessage: builder.mutation<{ message: string; messageId: string }, { message: string; chatId: string }>({
      query: (data) => ({
        url: "/ai/chat",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Message"],
    }),
  }),
})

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
  receiverId?: string
  chatId: string
  createdAt: string
  sender?: User
}

export const {
  useGoogleLoginMutation,
  useGetUsersQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useSendAIMessageMutation,
} = apiSlice
