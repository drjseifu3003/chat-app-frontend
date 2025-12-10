import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

interface SocketState {
  socket: any | null
  isConnected: boolean
  onlineUsers: string[]
}

const initialState: SocketState = {
  socket: null,
  isConnected: false,
  onlineUsers: [],
}

const socketSlice = createSlice({
  name: "socket",
  initialState,
  reducers: {
    setSocket: (state, action: PayloadAction<any>) => {
      state.socket = action.payload
      state.isConnected = true
    },
    disconnectSocket: (state) => {
      state.socket = null
      state.isConnected = false
      state.onlineUsers = []
    },
    setOnlineUsers: (state, action: PayloadAction<string[]>) => {
      state.onlineUsers = action.payload
    },
    addOnlineUser: (state, action: PayloadAction<string>) => {
      if (!state.onlineUsers.includes(action.payload)) {
        state.onlineUsers.push(action.payload)
      }
    },
    removeOnlineUser: (state, action: PayloadAction<string>) => {
      state.onlineUsers = state.onlineUsers.filter((id) => id !== action.payload)
    },
  },
})

export const { setSocket, disconnectSocket, setOnlineUsers, addOnlineUser, removeOnlineUser } = socketSlice.actions
export default socketSlice.reducer
