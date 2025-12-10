"use client"

import { useEffect } from "react"
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks"
import {
  setSocket,
  disconnectSocket,
  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser,
} from "@/lib/redux/slices/socketSlice"
import { addMessage } from "@/lib/redux/slices/chatSlice"
import { socketService } from "@/lib/socket/socketService"

export function useSocket() {
  const dispatch = useAppDispatch()
  const { token, user, isAuthenticated } = useAppSelector((state) => state.auth)
  const { isConnected } = useAppSelector((state) => state.socket)

  useEffect(() => {
    if (!isAuthenticated || !token || isConnected) return


    const socket = socketService.connect(token)
    dispatch(setSocket(socket))

    socket.on("users:online", (data: { userIds: string[] }) => {
      dispatch(setOnlineUsers(data.userIds))
    })

    socket.on("user:online", (data: { userId: string }) => {
      dispatch(addOnlineUser(data.userId))
    })

    socket.on("user:offline", (data: { userId: string }) => {
      dispatch(removeOnlineUser(data.userId))
    })

    socket.on("message:receive", (message: any) => {
      dispatch(addMessage(message))
    })

    socket.on("message:sent", (data: any) => {
      dispatch(addMessage(data))
    })

    socket.on("connect_error", (error: Error) => {
    })

    socket.on("connect", () => {
    })

    // Cleanup on unmount
    return () => {
      if (isConnected) {
        socketService.disconnect()
        dispatch(disconnectSocket())
      }
    }
  }, [isAuthenticated, token, isConnected, dispatch, user])

  return {
    socket: socketService.getSocket(),
    isConnected,
  }
}
