import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import ReportForm from "@/components/report-form"
import LogoutButton from "@/components/logout-button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, BarChart3, Download, List } from "lucide-react"
import Link from "next/link"

export default async function HomePage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get basic stats
  const { data: reportsData } = await supabase.from("work_reports").select("status").eq("user_id", data.user.id)

  const totalReports = reportsData?.length || 0
  const completedReports = reportsData?.filter((r) => r.status === "Selesai").length || 0
  const progressReports = reportsData?.filter((r) => r.status === "Progress").length || 0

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
          {/* Form Section */}
          <div className="lg:col-span-2">
            <ReportForm />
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
                  <span className="text-sm text-muted-foreground">Total Laporan</span>
                  <span className="font-semibold">{totalReports}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Selesai</span>
                  <span className="font-semibold text-green-600">{completedReports}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Progress</span>
                  <span className="font-semibold text-blue-600">{progressReports}</span>
                </div>
              </CardContent>
            </Card>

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
