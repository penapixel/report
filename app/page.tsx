import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import LogoutButton from "@/components/logout-button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, BarChart3, Download, List } from "lucide-react"
import Link from "next/link"
import TasksQuickList from "@/components/tasks-quick-list"

export default async function HomePage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get basic stats from tasks
  const { data: tasksData } = await supabase
    .from("tasks")
    .select("status")
    .eq("user_id", data.user.id)

  const totalTasks = tasksData?.length || 0
  const completedTasks = tasksData?.filter((r) => r.status === "done").length || 0
  const pendingTasks = tasksData?.filter((r) => r.status === "pending").length || 0

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", data.user.id).single()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border glass">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="gradient-primary p-2 rounded-xl shadow-lg">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-card-foreground">Daily Report</h1>
                <p className="text-muted-foreground">Professional Activity Tracking System</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Link href="/reports">
                <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                  <List className="h-4 w-4" />
                  Lihat Semua
                </Button>
              </Link>
              <Link href="/notes">
                <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                  <FileText className="h-4 w-4" />
                  Catatan
                </Button>
              </Link>
              <Link href="/history">
                <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                  <List className="h-4 w-4" />
                  Riwayat
                </Button>
              </Link>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Selamat datang,</p>
                <p className="font-medium text-card-foreground">{profile?.full_name || data.user.email}</p>
              </div>
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Tasks Section (Google Tasks style) */}
          <div className="lg:col-span-2">
            <TasksQuickList userId={data.user.id} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BarChart3 className="h-5 w-5" />
                  Statistik Cepat
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Tugas</span>
                  <span className="font-semibold">{totalTasks}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Selesai</span>
                  <span className="font-semibold text-green-600">{completedTasks}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pending</span>
                  <span className="font-semibold text-blue-600">{pendingTasks}</span>
                </div>
              </CardContent>
            </Card>

            {/* You can add more widgets here if needed */}

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Download className="h-5 w-5" />
                  Aksi Cepat
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/reports">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <List className="h-4 w-4 mr-2" />
                    Lihat Semua Laporan
                  </Button>
                </Link>
                <p className="text-sm text-muted-foreground">Fitur export tersedia di halaman laporan.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
