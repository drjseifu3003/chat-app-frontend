"use client"

import type React from "react"

import { useRef } from "react"
import { Provider } from "react-redux"
import { store } from "../redux/store"

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef(store)

  return <Provider store={storeRef.current}>{children}</Provider>
}
