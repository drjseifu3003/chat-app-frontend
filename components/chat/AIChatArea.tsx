"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { useAppSelector } from "@/lib/redux/hooks"
import { useSendAIMessageMutation } from "@/lib/redux/api/apiSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Sparkles, Loader2, Bot } from "lucide-react"
import { OptimizedAvatar } from "../OptimizedAvatar"

interface AIMessage {
  id: string
  role: "user" | "assistant"
  content: string
  createdAt: string
}

export function AIChatArea() {
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<AIMessage[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  const { user: currentUser } = useAppSelector((state) => state.auth)
  const { activeChat } = useAppSelector((state) => state.chat)

  const [sendAIMessage, { isLoading: isSending }] = useSendAIMessageMutation()

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth", block: "end" })
    }
  }, [messages])

  useEffect(() => {
    // Reset messages when switching to AI chat
    if (activeChat?.isAI) {
      setMessages([])
    }
  }, [activeChat?.isAI])

  const handleSend = async () => {
    if (!message.trim() || !activeChat) return

    const userMessage: AIMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: message,
      createdAt: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setMessage("")

    try {
      const response = await sendAIMessage({
        message: userMessage.content,
        chatId: activeChat.id,
      }).unwrap()

      const aiMessage: AIMessage = {
        id: response.messageId || `ai-${Date.now()}`,
        role: "assistant",
        content: response.message,
        createdAt: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, aiMessage])
    } catch (error) {
      console.error("Failed to get AI response:", error)

      const errorMessage: AIMessage = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        createdAt: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, errorMessage])
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="p-4 border-b border-border bg-card flex items-center gap-3 shadow-sm">
        <div className="bg-gradient-to-br from-primary to-accent rounded-lg p-2">
          <Sparkles className="h-6 w-6 text-primary-foreground" />
        </div>
        <div>
          <h2 className="font-bold text-foreground">AI Assistant</h2>
          <p className="text-xs text-muted-foreground">Powered by Gemini - Always available to help</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="text-center py-12 space-y-6">
                <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto">
                  <Bot className="h-10 w-10 text-primary" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-foreground mb-2">Chat with AI Assistant</p>
                  <p className="text-sm text-muted-foreground mb-6">
                    Ask me anything! I can help with code, answer questions, or just chat.
                  </p>
                </div>
                <div className="grid gap-2 max-w-md mx-auto">
                  <button
                    onClick={() => setMessage("What can you help me with?")}
                    className="text-left p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors text-sm"
                  >
                    What can you help me with?
                  </button>
                  <button
                    onClick={() => setMessage("Explain React hooks in simple terms")}
                    className="text-left p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors text-sm"
                  >
                    Explain React hooks in simple terms
                  </button>
                  <button
                    onClick={() => setMessage("Help me debug a JavaScript error")}
                    className="text-left p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors text-sm"
                  >
                    Help me debug a JavaScript error
                  </button>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === "user"

                return (
                  <div key={msg.id} className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
                    <div className="flex-shrink-0">
                      {isUser ? (
                        <OptimizedAvatar
                          src={currentUser?.picture}
                          alt={currentUser?.name || "User"}
                          fallback={currentUser?.name?.slice(0, 2).toUpperCase() || "U"}
                          className="h-8 w-8"
                        />
                      ) : (
                        <div className="bg-gradient-to-br from-primary to-accent rounded-lg p-1.5 h-8 w-8 flex items-center justify-center">
                          <Sparkles className="h-4 w-4 text-primary-foreground" />
                        </div>
                      )}
                    </div>
                    <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? "items-end" : ""}`}>
                      <div
                        className={`rounded-2xl px-4 py-2 ${
                          isUser
                            ? "bg-primary text-primary-foreground rounded-tr-sm"
                            : "bg-muted text-foreground rounded-tl-sm"
                        }`}
                      >
                        <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      <span className="text-xs text-muted-foreground px-2">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
            {isSending && (
              <div className="flex gap-3">
                <div className="bg-gradient-to-br from-primary to-accent rounded-lg p-1.5 h-8 w-8 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="h-4 w-4 text-primary-foreground" />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="rounded-2xl px-4 py-3 bg-muted rounded-tl-sm">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card shadow-sm">
        <div className="flex gap-2">
          <Input
            placeholder="Ask AI anything..."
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
            className="flex-shrink-0 h-11 w-11 bg-gradient-to-br from-primary to-accent hover:opacity-90"
          >
            {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 px-1">Press Enter to send, Shift + Enter for new line</p>
      </div>
    </div>
  )
}