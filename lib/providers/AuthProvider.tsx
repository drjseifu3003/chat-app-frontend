"use client"

import type React from "react"

import { useEffect } from "react"
import { useAppDispatch } from "../redux/hooks"
import { restoreAuth } from "../redux/slices/authSlice"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const token = localStorage.getItem("token")
    const userStr = localStorage.getItem("user")

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr)
        dispatch(restoreAuth({ user, token }))
      } catch (error) {
        console.error("Failed to restore auth:", error)
        localStorage.removeItem("token")
        localStorage.removeItem("user")
      }
    }
  }, [dispatch])

  return <>{children}</>
}
