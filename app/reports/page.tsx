"use client"

import { useState } from "react"
import ReportsTable from "@/components/reports-table"
import ReportForm from "@/components/report-form"
import LogoutButton from "@/components/logout-button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Plus, BarChart3 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import Link from "next/link"

export default function ReportsPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleReportAdded = () => {
    setRefreshTrigger((prev) => prev + 1)
    setIsDialogOpen(false)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <div className="bg-primary text-primary-foreground p-2 rounded-lg cursor-pointer hover:bg-primary/90 transition-colors">
                  <BarChart3 className="h-6 w-6" />
                </div>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-card-foreground">Daftar Laporan</h1>
                <p className="text-muted-foreground">Kelola dan lihat semua laporan kerja Anda</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Tambah Laporan
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Tambah Laporan Baru</DialogTitle>
                  </DialogHeader>
                  <ReportForm onReportAdded={handleReportAdded} />
                </DialogContent>
              </Dialog>
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <ReportsTable refreshTrigger={refreshTrigger} />
      </main>
    </div>
  )
}
