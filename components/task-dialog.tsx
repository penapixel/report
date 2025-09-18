"use client"

import { useMemo, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"

export default function TaskDialog({ userId, onCreated }: { userId: string; onCreated?: () => void }) {
  const supabase = useMemo(() => createClient(), [])
  const { toast } = useToast()

  const [open, setOpen] = useState(false)
  const [desc, setDesc] = useState("")
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10))
  const [allDay, setAllDay] = useState(false)
  const [repeat, setRepeat] = useState("none")
  // proyek dihilangkan, gunakan jenis saja
  const [jenis, setJenis] = useState("AFC")
  const [category, setCategory] = useState("")
  const [customCategory, setCustomCategory] = useState("")
  const [loading, setLoading] = useState(false)

  async function save() {
    if (!desc.trim()) {
      toast({ title: "Deskripsi pekerjaan harus diisi", variant: "destructive" })
      return
    }
    setLoading(true)
    const deskripsi = desc.trim()
    const finalCategory = category === "Lainnya" ? (customCategory.trim() || "Lainnya") : category || null
    const payload: any = {
      user_id: userId,
      tanggal: date,
      jenis: jenis || null,
      kategori: finalCategory,
      deskripsi,
      status: "pending",
    }
    const { error } = await supabase.from("tasks").insert(payload)
    setLoading(false)
    if (error) {
      // Log detail error untuk debugging
      // eslint-disable-next-line no-console
      console.error('[insert tasks] error', { message: error.message, details: (error as any).details, hint: (error as any).hint, code: (error as any).code })
      toast({ title: "Gagal menyimpan tugas", description: error.message, variant: "destructive" })
      return
    }
    toast({ title: "Tugas disimpan" })
    setOpen(false)
    setDesc("")
    setCategory("")
    setCustomCategory("")
    setAllDay(false)
    setRepeat("none")
    setJenis("AFC")
    onCreated?.()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="bg-transparent">Tambah Tugas</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tambahkan tugas</DialogTitle>
          <DialogDescription>Isi tanggal, kategori, jenis, dan deskripsi pekerjaan. Klik Simpan untuk menambahkan ke daftar.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {/* Tanggal */}
          <div className="flex items-center gap-2">
            <Input type="date" className="w-1/2" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox id="allday" checked={allDay} onCheckedChange={(v) => setAllDay(Boolean(v))} />
            <label htmlFor="allday" className="text-sm">Sepanjang hari</label>
          </div>

          {/* Berulang & Kategori */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-muted-foreground">Berulang</label>
              <Select value={repeat} onValueChange={setRepeat}>
                <SelectTrigger><SelectValue placeholder="Tidak berulang" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tidak berulang</SelectItem>
                  <SelectItem value="daily">Harian</SelectItem>
                  <SelectItem value="weekly">Mingguan</SelectItem>
                  <SelectItem value="monthly">Bulanan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Kategori</label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Broadcast">Broadcast</SelectItem>
                  <SelectItem value="Design Grafis">Design Grafis</SelectItem>
                  <SelectItem value="Lainnya">Lainnya...</SelectItem>
                </SelectContent>
              </Select>
              {category === "Lainnya" && (
                <div className="mt-2">
                  <Input placeholder="Tulis kategori" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} />
                </div>
              )}
            </div>
          </div>
          {/* Deskripsi pekerjaan */}
          <Textarea placeholder="Pekerjaan apa yang dilakukan..." value={desc} onChange={(e) => setDesc(e.target.value)} />

          {/* Jenis (AFC / AqshaMart) */}
          <div>
            <label className="text-xs text-muted-foreground">Jenis</label>
            <Select value={jenis} onValueChange={setJenis}>
              <SelectTrigger><SelectValue placeholder="Pilih jenis" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="AFC">AFC</SelectItem>
                <SelectItem value="AqshaMart">AqshaMart</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={save} disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
