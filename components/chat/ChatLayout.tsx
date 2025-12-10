"use client"

import { useState } from "react"
import { UserList } from "./UserList"
import { ChatArea } from "./ChatArea"
import { AIChatArea } from "./AIChatArea"
import { useAppSelector } from "@/lib/redux/hooks"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

export function ChatLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const { activeChat } = useAppSelector((state) => state.chat)

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-card shadow-lg"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 fixed md:relative z-40 w-80 h-full bg-card border-r border-border transition-transform duration-200 ease-in-out`}
      >
        <UserList />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeChat ? (
          activeChat.isAI ? (
            <AIChatArea />
          ) : (
            <ChatArea />
          )
        ) : (
          <div className="flex-1 flex items-center justify-center text-center p-8">
            <div className="max-w-md space-y-4">
              <div className="bg-muted rounded-full w-24 h-24 flex items-center justify-center mx-auto">
                <svg className="w-12 h-12 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-foreground">Start a conversation</h2>
              <p className="text-muted-foreground">Select a user from the list or chat with AI to begin messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
