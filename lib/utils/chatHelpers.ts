import type { Message } from "../types"

/**
 * Group messages by date for display
 */
export function groupMessagesByDate(messages: Message[]) {
  const groups: Record<string, Message[]> = {}

  messages.forEach((message) => {
    const date = new Date(message.createdAt).toLocaleDateString()
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(message)
  })

  return groups
}

/**
 * Format chat timestamp
 */
export function formatMessageTime(timestamp: string): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)

  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins}m ago`

  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays}d ago`

  return date.toLocaleDateString()
}

/**
 * Generate chat ID from two user IDs
 */
export function generateChatId(userId1: string, userId2: string): string {
  const sorted = [userId1, userId2].sort()
  return `chat-${sorted[0]}-${sorted[1]}`
}

/**
 * Truncate long text
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + "..."
}
