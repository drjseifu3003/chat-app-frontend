import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { message, chatId } = await request.json()

    if (!message || !chatId) {
      return NextResponse.json({ error: "Message and chatId are required" }, { status: 400 })
    }

    // Note: Your Node.js backend should handle the actual OpenAI integration
    // This is a placeholder route that forwards to your backend
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

    const response = await fetch(`${API_URL}/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: request.headers.get("authorization") || "",
      },
      body: JSON.stringify({ message, chatId }),
    })

    if (!response.ok) {
      throw new Error("Failed to get AI response")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("AI chat error:", error)
    return NextResponse.json({ error: "Failed to process AI chat" }, { status: 500 })
  }
}
