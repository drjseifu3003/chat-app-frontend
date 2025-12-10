"use client"

import { GoogleLogin } from "@react-oauth/google"
import { useGoogleLoginMutation } from "@/lib/redux/api/apiSlice"
import { useAppDispatch } from "@/lib/redux/hooks"
import { setCredentials } from "@/lib/redux/slices/authSlice"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare, Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export function LoginPage() {
  const [googleLogin, { isLoading }] = useGoogleLoginMutation()
  const dispatch = useAppDispatch()
  const router = useRouter()
  const [error, setError] = useState<string>("")

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      setError("")
      const result = await googleLogin({
        tokenId: credentialResponse.credential, // This is the ID token (JWT)
      }).unwrap()

      dispatch(setCredentials(result))
      router.push("/chat")
    } catch (error: any) {
      console.error("Login failed:", error)
      setError(error?.data?.error || "Login failed. Please try again.")
    }
  }

  const handleGoogleError = () => {
    console.error("Google login failed")
    setError("Google login failed. Please try again.")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-2">
            <div className="bg-primary rounded-xl p-2">
              <MessageSquare className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">Shipper Chat</h1>
          </div>
        </div>

        <Card className="border-border shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">Welcome back</CardTitle>
            <CardDescription className="text-center text-base">
              Sign in to start chatting with your team and AI assistant
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="space-y-3">
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  size="large"
                  text="continue_with"
                  width="100%"
                  logo_alignment="left"
                />
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Features</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 text-sm">
                <MessageSquare className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-foreground">Real-time Messaging</p>
                  <p className="text-muted-foreground">Chat instantly with online users</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <Sparkles className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-foreground">AI Assistant</p>
                  <p className="text-muted-foreground">Get help from our intelligent chatbot</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  )
}
