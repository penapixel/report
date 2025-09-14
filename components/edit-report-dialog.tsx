"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { CalendarIcon, FileText, Building2, Activity, Tag } from "lucide-react"

interface WorkReport {
  id: string
  tanggal: string
  proyek: string
  status: string
  kategori: string
  deskripsi: string
}

interface EditReportDialogProps {
  report: WorkReport | null
  isOpen: boolean
  onClose: () => void
  onReportUpdated: () => void
}

export default function EditReportDialog({ report, isOpen, onClose, onReportUpdated }: EditReportDialogProps) {
  const [formData, setFormData] = useState({
    tanggal: "",
    proyek: "",
    status: "",
    kategori: "",
    deskripsi: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [showCustomCategory, setShowCustomCategory] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (report) {
      setFormData({
        tanggal: report.tanggal,
        proyek: report.proyek,
        status: report.status,
        kategori: report.kategori,
        deskripsi: report.deskripsi,
      })
    }
  }, [report])

  useEffect(() => {
    const standardCategories = ["Broadcast", "Admin", "Design Grafis"]
    if (report && !standardCategories.includes(report.kategori)) {
      setShowCustomCategory(true)
    }
  }, [report])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!report) return

    setIsLoading(true)

    try {
      const supabase = createClient()

      const { error } = await supabase
        .from("work_reports")
        .update({
          ...formData,
          updated_at: new Date().toISOString(),
        })
        .eq("id", report.id)

      if (error) throw error

      toast({
        title: "Laporan berhasil diperbarui!",
        description: "Perubahan telah disimpan ke database.",
      })

      onReportUpdated()
      onClose()
    } catch (error) {
      console.error("Error updating report:", error)
      toast({
        title: "Gagal memperbarui laporan",
        description: error instanceof Error ? error.message : "Terjadi kesalahan",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Edit Laporan Kerja
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tanggal */}
          <div className="space-y-2">
            <Label htmlFor="edit-tanggal" className="flex items-center gap-2 text-sm font-medium">
              <CalendarIcon className="h-4 w-4" />
              Tanggal
            </Label>
            <Input
              id="edit-tanggal"
              type="date"
              value={formData.tanggal}
              onChange={(e) => handleInputChange("tanggal", e.target.value)}
              required
              className="w-full"
            />
          </div>

          {/* Proyek */}
          <div className="space-y-2">
            <Label htmlFor="edit-proyek" className="flex items-center gap-2 text-sm font-medium">
              <Building2 className="h-4 w-4" />
              Proyek
            </Label>
            <Select value={formData.proyek} onValueChange={(value) => handleInputChange("proyek", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih proyek" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Aqshamart">Aqshamart</SelectItem>
                <SelectItem value="AFC">AFC</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="edit-status" className="flex items-center gap-2 text-sm font-medium">
              <Activity className="h-4 w-4" />
              Status
            </Label>
            <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Selesai">Selesai</SelectItem>
                <SelectItem value="Progress">Progress</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Kategori */}
          <div className="space-y-2">
            <Label htmlFor="edit-kategori" className="flex items-center gap-2 text-sm font-medium">
              <Tag className="h-4 w-4" />
              Kategori
            </Label>
            <Select
              value={formData.kategori}
              onValueChange={(value) => {
                if (value === "Lainnya") {
                  setShowCustomCategory(true)
                  return
                }
                setShowCustomCategory(false)
                handleInputChange("kategori", value)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Broadcast">Broadcast</SelectItem>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Design Grafis">Design Grafis</SelectItem>
                <SelectItem value="Lainnya">Lainnya</SelectItem>
              </SelectContent>
            </Select>

            {showCustomCategory && (
              <div className="mt-2">
                <Input
                  placeholder="Masukkan kategori lainnya..."
                  value={formData.kategori}
                  onChange={(e) => handleInputChange("kategori", e.target.value)}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Deskripsi */}
          <div className="space-y-2">
            <Label htmlFor="edit-deskripsi" className="text-sm font-medium">
              Deskripsi
            </Label>
            <Textarea
              id="edit-deskripsi"
              placeholder="Jelaskan detail pekerjaan yang dilakukan..."
              value={formData.deskripsi}
              onChange={(e) => handleInputChange("deskripsi", e.target.value)}
              required
              rows={4}
              className="resize-none"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Batal
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isLoading || !formData.proyek || !formData.status || !formData.kategori}
            >
              {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
