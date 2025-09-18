"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar, Edit, Tag, Activity, List } from "lucide-react"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import EditReportDialog from "./edit-report-dialog"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface WorkReport {
  id: string
  tanggal: string
  proyek: string
  status: string
  kategori: string
  deskripsi: string
  created_at: string
}

interface RecentReportsProps {
  userId: string
}

export default function RecentReports({ userId }: RecentReportsProps) {
  const [reports, setReports] = useState<WorkReport[]>([])
  const [loading, setLoading] = useState(true)
  const [editingReport, setEditingReport] = useState<WorkReport | null>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const { toast } = useToast()

  const fetchRecent = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("work_reports")
        .select("*")
        .eq("user_id", userId)
        .order("tanggal", { ascending: false })
        .limit(5)

      if (error) throw error
      setReports(data || [])
    } catch (err) {
      console.error("Failed to load recent reports", err)
      toast({
        title: "Gagal memuat laporan",
        description: "Terjadi kesalahan saat mengambil laporan terbaru",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  const handleEdit = (report: WorkReport) => {
    setEditingReport(report)
    setIsEditOpen(true)
  }

  const handleClose = () => {
    setIsEditOpen(false)
    setEditingReport(null)
  }

  const handleUpdated = () => {
    fetchRecent()
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Selesai":
        return "default" as const
      case "Progress":
        return "secondary" as const
      case "Pending":
        return "outline" as const
      default:
        return "outline" as const
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Selesai":
        return "text-green-600"
      case "Progress":
        return "text-blue-600"
      case "Pending":
        return "text-orange-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <List className="h-5 w-5" />
          Laporan Terbaru
        </CardTitle>
        <Link href="/reports">
          <Button variant="outline" className="bg-transparent">Lihat Semua</Button>
        </Link>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-sm text-muted-foreground">Memuat...</div>
        ) : reports.length === 0 ? (
          <div className="text-sm text-muted-foreground">Belum ada laporan. Tambahkan laporan pertama Anda di formulir.</div>
        ) : (
          <div className="hidden md:block">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Proyek</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead className="w-[80px]">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{format(new Date(r.tanggal), "dd/MM/yyyy")}</TableCell>
                      <TableCell>{r.proyek}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(r.status)} className={getStatusColor(r.status)}>
                          {r.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{r.kategori}</TableCell>
                      <TableCell className="max-w-xs">
                        <p className="line-clamp-2 text-sm">{r.deskripsi}</p>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEdit(r)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Mobile list */}
        {!loading && reports.length > 0 && (
          <div className="md:hidden space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="rounded-md border p-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {format(new Date(r.tanggal), "dd MMMM yyyy", { locale: localeId })}
                    </div>
                    <div className="text-sm font-medium">{r.proyek}</div>
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      <Badge variant={getStatusBadgeVariant(r.status)} className={getStatusColor(r.status)}>
                        {r.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Tag className="h-4 w-4" />
                      {r.kategori}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEdit(r)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-2 text-sm">
                  <p className="line-clamp-3">{r.deskripsi}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <EditReportDialog
          report={editingReport}
          isOpen={isEditOpen}
          onClose={handleClose}
          onReportUpdated={handleUpdated}
        />
      </CardContent>
    </Card>
  )
}
