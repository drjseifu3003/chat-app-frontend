import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { User, Message } from "../api/apiSlice"

interface ChatState {
  activeChat: {
    id: string
    user?: User
    isAI?: boolean
  } | null
  messages: Record<string, Message[]>
}

const initialState: ChatState = {
  activeChat: null,
  messages: {},
}

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setActiveChat: (state, action: PayloadAction<{ id: string; user?: User; isAI?: boolean }>) => {
      state.activeChat = action.payload
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      const chatId = action.payload.chatId
      if (!state.messages[chatId]) {
        state.messages[chatId] = []
      }
      state.messages[chatId].push(action.payload)
    },
    setMessages: (state, action: PayloadAction<{ chatId: string; messages: Message[] }>) => {
      state.messages[action.payload.chatId] = action.payload.messages
    },
  },
})

export const { setActiveChat, addMessage, setMessages } = chatSlice.actions
export default chatSlice.reducer
