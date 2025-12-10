"use client"
import { useGetUsersQuery } from "@/lib/redux/api/apiSlice"
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks"
import { setActiveChat } from "@/lib/redux/slices/chatSlice"
import { logout } from "@/lib/redux/slices/authSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { LogOut, MessageSquare, Search, Sparkles } from "lucide-react"
import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { OptimizedAvatar } from "../OptimizedAvatar"

export function UserList() {
  const [searchQuery, setSearchQuery] = useState("")
  const { data: users = [], isLoading } = useGetUsersQuery(undefined, {
    pollingInterval: 10000, // Poll every 10 seconds instead of constantly
    refetchOnMountOrArgChange: 30, // Cache for 30 seconds
  })
  const { user: currentUser } = useAppSelector((state) => state.auth)
  const { onlineUsers: rawOnlineUsers } = useAppSelector((state) => state.socket)
  const { activeChat } = useAppSelector((state) => state.chat)
  const dispatch = useAppDispatch()
  const router = useRouter()

  const onlineUsers = useMemo(() => {
    return Array.isArray(rawOnlineUsers) ? rawOnlineUsers : []
  }, [rawOnlineUsers])

  const onlineCount = useMemo(() => {
    return onlineUsers.filter((userId) => userId !== currentUser?.id).length
  }, [onlineUsers, currentUser?.id])

  const filteredUsers = useMemo(
    () =>
      users.filter(
        (user) =>
          user.id !== currentUser?.id &&
          (user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase())),
      ),
    [users, currentUser, searchQuery],
  )

  const handleUserClick = (user: any) => {
    dispatch(
      setActiveChat({
        id: `chat-${user.id}`,
        user,
        isAI: false,
      }),
    )
  }

  const handleAIClick = () => {
    dispatch(
      setActiveChat({
        id: "ai-chat",
        isAI: true,
      }),
    )
  }

  const handleLogout = () => {
    dispatch(logout())
    router.push("/")
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="bg-primary rounded-lg p-1.5">
              <MessageSquare className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-lg font-bold text-foreground">Shipper Chat</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>

        {/* Current User */}
        <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
          <OptimizedAvatar
            src={currentUser?.picture}
            alt={currentUser?.name || "User"}
            fallback={currentUser?.name?.slice(0, 2).toUpperCase() || "U"}
            className="h-10 w-10 ring-2 ring-primary/20"
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-foreground truncate">{currentUser?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{currentUser?.email}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-online animate-pulse" />
            <span className="text-xs text-muted-foreground">Online</span>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-muted border-0 focus-visible:ring-1"
          />
        </div>
      </div>

      {/* AI Chat Button */}
      <div className="p-4 border-b border-border">
        <Button
          variant={activeChat?.isAI ? "default" : "outline"}
          className="w-full justify-start gap-3 h-auto py-3"
          onClick={handleAIClick}
        >
          <div className="bg-gradient-to-br from-primary to-accent rounded-lg p-2">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="text-left">
            <p className="font-semibold">AI Assistant</p>
            <p className="text-xs opacity-80">Chat with AI</p>
          </div>
        </Button>
      </div>

      {/* Users List */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between mb-2 px-2">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Users ({filteredUsers.length})
              </h2>
              <Badge variant="secondary" className="text-xs">
                {onlineCount} online
              </Badge>
            </div>

            {isLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredUsers.length === 0 ? (
              <p className="text-center text-muted-foreground py-8 text-sm">No users found</p>
            ) : (
              filteredUsers.map((user) => {
                const isOnline = onlineUsers.includes(user.id)
                const isActive = activeChat?.user?.id === user.id

                return (
                  <button
                    key={user.id}
                    onClick={() => handleUserClick(user)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-primary/10 border border-primary/20"
                        : "hover:bg-muted/50 border border-transparent"
                    }`}
                  >
                    <div className="relative">
                      <OptimizedAvatar
                        src={user.picture}
                        alt={user.name}
                        fallback={user.name.slice(0, 2).toUpperCase()}
                        className="h-10 w-10"
                      />
                      <div
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${
                          isOnline ? "bg-online" : "bg-muted-foreground"
                        }`}
                      />
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{isOnline ? "Online" : "Offline"}</p>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
