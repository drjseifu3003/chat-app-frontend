"use client"

import type React from "react"

import { useEffect, useRef, useState, useMemo } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks"
import { useGetMessagesQuery, useSendMessageMutation } from "@/lib/redux/api/apiSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Sparkles, Loader2 } from "lucide-react"
import { socketService } from "@/lib/socket/socketService"
import { OptimizedAvatar } from "../OptimizedAvatar"

export function ChatArea() {
  const [message, setMessage] = useState("")
  const [localMessages, setLocalMessages] = useState<any[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  const dispatch = useAppDispatch()
  const { activeChat } = useAppSelector((state) => state.chat)
  const { user: currentUser } = useAppSelector((state) => state.auth)
  const { onlineUsers } = useAppSelector((state) => state.socket)

  const { data: messages = [], refetch } = useGetMessagesQuery(
    { userId: activeChat?.user?.id || "" },
    {
      skip: !activeChat?.user?.id,
      pollingInterval: 30000,
      refetchOnMountOrArgChange: 30,
    },
  )
  const [sendMessageMutation, { isLoading: isSending }] = useSendMessageMutation()

  const allMessages = useMemo(() => {

    const combined = [...messages, ...localMessages]
    const uniqueMap = new Map()

    // Add all real messages by ID
    messages.forEach((msg) => {
      uniqueMap.set(msg.id, msg)
    })

    // Add temp messages only if no real message with same ID exists
    localMessages.forEach((msg) => {
      if (!uniqueMap.has(msg.id)) {
        // Check if a real message with matching content already exists
        const duplicate = Array.from(uniqueMap.values()).find(
          (realMsg) =>
            realMsg.content === msg.content &&
            realMsg.senderId === msg.senderId &&
            realMsg.receiverId === msg.receiverId,
        )
        if (!duplicate) {
          uniqueMap.set(msg.id, msg)
        }
      }
    })

    const result = Array.from(uniqueMap.values()).sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )

    return result
  }, [messages, localMessages])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth", block: "end" })
    }
  }, [allMessages])

  useEffect(() => {
    setLocalMessages([])
  }, [activeChat?.user?.id])

  useEffect(() => {
    const socket = socketService.getSocket()
    if (!socket || !activeChat?.user?.id) return

    const handleMessageReceive = (newMessage: any) => {
      // Check if message belongs to current chat
      const isRelevant =
        (newMessage.senderId === activeChat.user?.id && newMessage.receiverId === currentUser?.id) ||
        (newMessage.receiverId === activeChat.user?.id && newMessage.senderId === currentUser?.id)

      if (isRelevant) {
        refetch()
      }
    }

    socket.on("message:receive", handleMessageReceive)

    return () => {
      socket.off("message:receive", handleMessageReceive)
    }
  }, [activeChat?.user?.id, currentUser?.id, refetch])

  useEffect(() => {
    if (messages.length > 0) {
      setLocalMessages((prevLocal) => {
        const filtered = prevLocal.filter((tempMsg) => {
          const hasDuplicate = messages.some(
            (realMsg) =>
              realMsg.content === tempMsg.content &&
              realMsg.senderId === tempMsg.senderId &&
              realMsg.receiverId === tempMsg.receiverId,
          )
          return !hasDuplicate
        })
        return filtered
      })
    }
  }, [messages])

  const handleSend = async () => {
    if (!message.trim() || !activeChat?.user) return

    const tempId = `temp-${Date.now()}`
    const tempMessage = {
      id: tempId,
      content: message,
      senderId: currentUser?.id || "",
      receiverId: activeChat.user.id,
      chatId: activeChat.id,
      createdAt: new Date().toISOString(),
      sender: currentUser,
    }

    setLocalMessages((prev) => [...prev, tempMessage])
    setMessage("")

    try {
      await sendMessageMutation({
        content: tempMessage.content,
        receiverId: activeChat.user.id,
      }).unwrap()

      // The backend will broadcast after saving via HTTP

      await refetch()
    } catch (error) {
      console.error("Failed to send message:", error)
      setLocalMessages((prev) => prev.filter((msg) => msg.id !== tempId))
      setMessage(tempMessage.content)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const onlineUserIds = useMemo(() => {
    return Array.isArray(onlineUsers) ? onlineUsers : []
  }, [onlineUsers])

  if (!activeChat) return null

  const isOnline = activeChat.user ? onlineUserIds.includes(activeChat.user.id) : false

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="p-4 border-b border-border bg-card flex items-center gap-3 shadow-sm">
        {activeChat.isAI ? (
          <>
            <div className="bg-gradient-to-br from-primary to-accent rounded-lg p-2">
              <Sparkles className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-bold text-foreground">AI Assistant</h2>
              <p className="text-xs text-muted-foreground">Always available to help</p>
            </div>
          </>
        ) : (
          <>
            <div className="relative">
              <OptimizedAvatar
                src={activeChat.user?.picture}
                alt={activeChat.user?.name || "User"}
                fallback={activeChat.user?.name.slice(0, 2).toUpperCase() || "U"}
                className="h-10 w-10"
              />
              <div
                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${
                  isOnline ? "bg-online animate-pulse" : "bg-muted-foreground"
                }`}
              />
            </div>
            <div>
              <h2 className="font-bold text-foreground">{activeChat.user?.name}</h2>
              <p className="text-xs text-muted-foreground">{isOnline ? "Online" : "Offline"}</p>
            </div>
          </>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4" ref={scrollRef}>
            {allMessages.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-muted rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Send className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-medium">No messages yet</p>
                <p className="text-sm text-muted-foreground">Start the conversation!</p>
              </div>
            ) : (
              allMessages.map((msg) => {
                const isOwn = msg.senderId === currentUser?.id
                const sender = msg.sender || activeChat.user
                const isTemp = msg.id.startsWith("temp-")

                return (
                  <div key={msg.id} className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""}`}>
                    <OptimizedAvatar
                      src={isOwn ? currentUser?.picture : sender?.picture}
                      alt={sender?.name || "User"}
                      fallback={sender?.name?.slice(0, 2).toUpperCase() || "U"}
                      className="h-8 w-8 flex-shrink-0"
                    />
                    <div className={`flex flex-col gap-1 max-w-[70%] ${isOwn ? "items-end" : ""}`}>
                      <div
                        className={`rounded-2xl px-4 py-2 ${
                          isOwn
                            ? "bg-primary text-primary-foreground rounded-tr-sm"
                            : "bg-muted text-foreground rounded-tl-sm"
                        } ${isTemp ? "opacity-70" : ""}`}
                      >
                        <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                      </div>
                      <div className="flex items-center gap-1.5 px-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {isTemp && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card shadow-sm">
        <div className="flex gap-2">
          <Input
            placeholder={activeChat.isAI ? "Ask AI anything..." : "Type a message..."}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1 bg-muted border-0 focus-visible:ring-1 h-11"
            disabled={isSending}
          />
          <Button
            onClick={handleSend}
            disabled={!message.trim() || isSending}
            size="icon"
            className="flex-shrink-0 h-11 w-11"
          >
            {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 px-1">Press Enter to send, Shift + Enter for new line</p>
      </div>
    </div>
  )
}
