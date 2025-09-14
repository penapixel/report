"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { CalendarIcon, FileText, Building2, Activity, Tag } from "lucide-react"

interface ReportFormData {
  tanggal: string
  proyek: string
  status: string
  kategori: string
  deskripsi: string
}

interface ReportFormProps {
  onReportAdded?: () => void
}

export default function ReportForm({ onReportAdded }: ReportFormProps) {
  const [formData, setFormData] = useState<ReportFormData>({
    tanggal: new Date().toISOString().split("T")[0],
    proyek: "",
    status: "",
    kategori: "",
    deskripsi: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [showCustomCategory, setShowCustomCategory] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()

      // Get current user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()
      if (userError || !user) {
        throw new Error("User not authenticated")
      }

      // Insert report
      const { error } = await supabase.from("work_reports").insert({
        ...formData,
        user_id: user.id,
      })

      if (error) throw error

      // Reset form
      setFormData({
        tanggal: new Date().toISOString().split("T")[0],
        proyek: "",
        status: "",
        kategori: "",
        deskripsi: "",
      })

      toast({
        title: "Laporan berhasil ditambahkan!",
        description: "Data laporan kerja telah disimpan ke database.",
      })

      // Notify parent component
      if (onReportAdded) {
        onReportAdded()
      }
    } catch (error) {
      console.error("Error adding report:", error)
      toast({
        title: "Gagal menambahkan laporan",
        description: error instanceof Error ? error.message : "Terjadi kesalahan",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof ReportFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-xl md:text-2xl font-bold text-primary flex items-center justify-center gap-2">
          <FileText className="h-5 w-5 md:h-6 md:w-6" />
          Form Laporan Kerja
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          {/* Tanggal */}
          <div className="space-y-2">
            <Label htmlFor="tanggal" className="flex items-center gap-2 text-sm font-medium">
              <CalendarIcon className="h-4 w-4" />
              Tanggal
            </Label>
            <Input
              id="tanggal"
              type="date"
              value={formData.tanggal}
              onChange={(e) => handleInputChange("tanggal", e.target.value)}
              required
              className="w-full"
            />
          </div>

          {/* Proyek */}
          <div className="space-y-2">
            <Label htmlFor="proyek" className="flex items-center gap-2 text-sm font-medium">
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
            <Label htmlFor="status" className="flex items-center gap-2 text-sm font-medium">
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
            <Label htmlFor="kategori" className="flex items-center gap-2 text-sm font-medium">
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
            <Label htmlFor="deskripsi" className="text-sm font-medium">
              Deskripsi
            </Label>
            <Textarea
              id="deskripsi"
              placeholder="Jelaskan detail pekerjaan yang dilakukan..."
              value={formData.deskripsi}
              onChange={(e) => handleInputChange("deskripsi", e.target.value)}
              required
              rows={4}
              className="resize-none"
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full mt-4"
            disabled={isLoading || !formData.proyek || !formData.status || !formData.kategori}
          >
            {isLoading ? "Menyimpan..." : "Simpan Laporan"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
