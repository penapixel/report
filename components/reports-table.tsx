"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Edit, Trash2, Calendar, Building2, Activity, Tag, Download } from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import EditReportDialog from "./edit-report-dialog"

interface WorkReport {
  id: string
  tanggal: string
  proyek: string
  status: string
  kategori: string
  deskripsi: string
  created_at: string
}

interface ReportsTableProps {
  refreshTrigger?: number
}

export default function ReportsTable({ refreshTrigger }: ReportsTableProps) {
  const [reports, setReports] = useState<WorkReport[]>([])
  const [filteredReports, setFilteredReports] = useState<WorkReport[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterProyek, setFilterProyek] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterKategori, setFilterKategori] = useState("all")
  const [editingReport, setEditingReport] = useState<WorkReport | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const { toast } = useToast()

  const fetchReports = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("work_reports").select("*").order("tanggal", { ascending: false })

      if (error) throw error
      setReports(data || [])
    } catch (error) {
      console.error("Error fetching reports:", error)
      toast({
        title: "Gagal memuat laporan",
        description: "Terjadi kesalahan saat mengambil data laporan",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const exportToXLSX = async () => {
    setIsExporting(true)
    try {
      // Dynamic import to reduce bundle size
      const XLSX = await import("xlsx")

      // Prepare data for export
      const exportData = filteredReports.map((report, index) => ({
        No: index + 1,
        Tanggal: format(new Date(report.tanggal), "dd/MM/yyyy"),
        Proyek: report.proyek,
        Status: report.status,
        Kategori: report.kategori,
        Deskripsi: report.deskripsi,
        Dibuat: format(new Date(report.created_at), "dd/MM/yyyy HH:mm"),
      }))

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(exportData)

      // Set column widths
      const colWidths = [
        { wch: 5 }, // No
        { wch: 12 }, // Tanggal
        { wch: 15 }, // Proyek
        { wch: 10 }, // Status
        { wch: 15 }, // Kategori
        { wch: 50 }, // Deskripsi
        { wch: 18 }, // Dibuat
      ]
      ws["!cols"] = colWidths

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, "Laporan Kerja")

      // Generate filename with current date
      const filename = `laporan-kerja-${format(new Date(), "yyyy-MM-dd")}.xlsx`

      // Save file
      XLSX.writeFile(wb, filename)

      toast({
        title: "Export berhasil!",
        description: `File ${filename} telah diunduh.`,
      })
    } catch (error) {
      console.error("Error exporting to XLSX:", error)
      toast({
        title: "Gagal export",
        description: "Terjadi kesalahan saat mengexport data",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const handleEditReport = (report: WorkReport) => {
    setEditingReport(report)
    setIsEditDialogOpen(true)
  }

  const handleCloseEditDialog = () => {
    setIsEditDialogOpen(false)
    setEditingReport(null)
  }

  const handleReportUpdated = () => {
    fetchReports()
  }

  const deleteReport = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus laporan ini?")) return

    try {
      const supabase = createClient()
      const { error } = await supabase.from("work_reports").delete().eq("id", id)

      if (error) throw error

      toast({
        title: "Laporan berhasil dihapus",
        description: "Data laporan telah dihapus dari database",
      })

      fetchReports()
    } catch (error) {
      console.error("Error deleting report:", error)
      toast({
        title: "Gagal menghapus laporan",
        description: error instanceof Error ? error.message : "Terjadi kesalahan",
        variant: "destructive",
      })
    }
  }

  // Filter and search logic
  useEffect(() => {
    let filtered = reports

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((report) => report.deskripsi.toLowerCase().includes(searchTerm.toLowerCase()))
    }

    // Project filter
    if (filterProyek !== "all") {
      filtered = filtered.filter((report) => report.proyek === filterProyek)
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter((report) => report.status === filterStatus)
    }

    // Category filter
    if (filterKategori !== "all") {
      filtered = filtered.filter((report) => report.kategori === filterKategori)
    }

    setFilteredReports(filtered)
  }, [reports, searchTerm, filterProyek, filterStatus, filterKategori])

  useEffect(() => {
    fetchReports()
  }, [refreshTrigger])

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Selesai":
        return "default"
      case "Progress":
        return "secondary"
      case "Pending":
        return "outline"
      default:
        return "outline"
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

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Memuat laporan...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Table className="h-5 w-5" />
              Daftar Laporan Kerja
            </CardTitle>
            <Button
              onClick={exportToXLSX}
              disabled={isExporting || filteredReports.length === 0}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              {isExporting ? "Mengexport..." : "Export XLSX"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {/* Search */}
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari berdasarkan deskripsi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Project Filter */}
            <Select value={filterProyek} onValueChange={setFilterProyek}>
              <SelectTrigger>
                <SelectValue placeholder="Semua Proyek" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Proyek</SelectItem>
                <SelectItem value="Aqshamart">Aqshamart</SelectItem>
                <SelectItem value="AFC">AFC</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Semua Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="Selesai">Selesai</SelectItem>
                <SelectItem value="Progress">Progress</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
              </SelectContent>
            </Select>

            {/* Category Filter */}
            <Select value={filterKategori} onValueChange={setFilterKategori}>
              <SelectTrigger>
                <SelectValue placeholder="Semua Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                <SelectItem value="Development">Development</SelectItem>
                <SelectItem value="Meeting">Meeting</SelectItem>
                <SelectItem value="Testing">Testing</SelectItem>
                <SelectItem value="Documentation">Documentation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Results count and export info */}
          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <span>
              Menampilkan {filteredReports.length} dari {reports.length} laporan
            </span>
            {filteredReports.length > 0 && <span>Klik Export XLSX untuk mengunduh data yang ditampilkan</span>}
          </div>

          {/* Mobile Cards View */}
          <div className="block md:hidden space-y-4">
            {filteredReports.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {reports.length === 0
                  ? "Belum ada laporan. Tambahkan laporan pertama Anda!"
                  : "Tidak ada laporan yang sesuai dengan filter."}
              </div>
            ) : (
              filteredReports.map((report) => (
                <Card key={report.id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(report.tanggal), "dd MMMM yyyy", { locale: id })}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Building2 className="h-4 w-4" />
                          <span className="font-medium">{report.proyek}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleEditReport(report)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          onClick={() => deleteReport(report.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        <Badge variant={getStatusBadgeVariant(report.status)} className={getStatusColor(report.status)}>
                          {report.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4" />
                        <span className="text-sm text-muted-foreground">{report.kategori}</span>
                      </div>
                    </div>

                    <div className="text-sm">
                      <p className="line-clamp-2">{report.deskripsi}</p>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>

          {/* Desktop Table View */}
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
                    <TableHead className="w-[100px]">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {reports.length === 0
                          ? "Belum ada laporan. Tambahkan laporan pertama Anda!"
                          : "Tidak ada laporan yang sesuai dengan filter."}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">{format(new Date(report.tanggal), "dd/MM/yyyy")}</TableCell>
                        <TableCell>{report.proyek}</TableCell>
                        <TableCell>
                          <Badge
                            variant={getStatusBadgeVariant(report.status)}
                            className={getStatusColor(report.status)}
                          >
                            {report.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{report.kategori}</TableCell>
                        <TableCell className="max-w-xs">
                          <p className="line-clamp-2 text-sm">{report.deskripsi}</p>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => handleEditReport(report)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                              onClick={() => deleteReport(report.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <EditReportDialog
        report={editingReport}
        isOpen={isEditDialogOpen}
        onClose={handleCloseEditDialog}
        onReportUpdated={handleReportUpdated}
      />
    </>
  )
}
