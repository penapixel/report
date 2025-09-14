"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function LogoutButton() {
  const router = useRouter()
  const { toast } = useToast()

  const handleLogout = async () => {
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signOut()

      if (error) throw error

      toast({
        title: "Berhasil logout",
        description: "Anda telah keluar dari sistem",
      })

      router.push("/auth/login")
    } catch (error) {
      console.error("Error logging out:", error)
      toast({
        title: "Gagal logout",
        description: "Terjadi kesalahan saat logout",
        variant: "destructive",
      })
    }
  }

  return (
    <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2 bg-transparent">
      <LogOut className="h-4 w-4" />
      Logout
    </Button>
  )
}
