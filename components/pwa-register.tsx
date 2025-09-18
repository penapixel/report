"use client"

import { useEffect } from "react"

export default function PWARegister() {
  useEffect(() => {
    if (typeof window === "undefined") return
    if ("serviceWorker" in navigator) {
      const register = async () => {
        try {
          await navigator.serviceWorker.register("/service-worker.js")
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error("SW registration failed", e)
        }
      }
      // Delay a bit to avoid race with Next hydration
      const t = setTimeout(register, 300)
      return () => clearTimeout(t)
    }
  }, [])

  return null
}
