"use client"

import { useEffect, useMemo, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import * as XLSX from "xlsx"

 type Task = {
  id: string
  user_id: string
  tanggal: string
  jenis: string | null
  status: "pending" | "done"
  kategori: string | null
  deskripsi: string | null
  done_at: string | null
  created_at: string
}

function toDateStr(d: Date) {
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${d.getFullYear()}-${mm}-${dd}`
}

export default function HistoryPage() {
  const supabase = useMemo(() => createClient(), [])

  const today = useMemo(() => new Date(), [])
  const [from, setFrom] = useState<string>(toDateStr(today))
  const [to, setTo] = useState<string>(toDateStr(today))
  const [jenis, setJenis] = useState<"ALL" | "AFC" | "AqshaMart">("ALL")
  const [kategori, setKategori] = useState<"ALL" | "Admin" | "Broadcast" | "Design Grafis" | "Lainnya">("ALL")
  const [q, setQ] = useState("")
  const [loading, setLoading] = useState(true)
  const [rows, setRows] = useState<Task[]>([])

  async function fetchData() {
    setLoading(true)
    const { data: user } = await supabase.auth.getUser()
    if (!user?.user) return
    let query = supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.user.id)
      .eq("status", "done")
      .gte("tanggal", from)
      .lte("tanggal", to)
      .order("done_at", { ascending: false })
    if (jenis !== "ALL") query = query.eq("jenis", jenis)
    if (kategori !== "ALL") query = query.eq("kategori", kategori)
    const { data, error } = await query
    if (!error) setRows((data as Task[]) || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, jenis, kategori])

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return rows
    return rows.filter((r) => (r.deskripsi || "").toLowerCase().includes(s))
  }, [rows, q])

  function exportXlsx() {
    const data = filtered.map((t) => ({
      Tanggal: t.tanggal,
      Jenis: t.jenis || "",
      Kategori: t.kategori || "",
      Deskripsi: t.deskripsi || "",
      SelesaiPada: t.done_at || ""
    }))
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(data)
    XLSX.utils.book_append_sheet(wb, ws, "Riwayat")
    const name = `riwayat_${from}_sd_${to}.xlsx`
    XLSX.writeFile(wb, name)
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Riwayat Selesai</h1>
        <Link href="/">
          <Button variant="outline" className="bg-transparent">Kembali</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">Dari</label>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">Sampai</label>
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <select className="h-9 rounded-md border bg-background px-2 text-sm" value={jenis} onChange={(e) => setJenis(e.target.value as any)}>
              <option value="ALL">Semua Jenis</option>
              <option value="AFC">AFC</option>
              <option value="AqshaMart">AqshaMart</option>
            </select>
            <select className="h-9 rounded-md border bg-background px-2 text-sm" value={kategori} onChange={(e) => setKategori(e.target.value as any)}>
              <option value="ALL">Semua Kategori</option>
              <option value="Admin">Admin</option>
              <option value="Broadcast">Broadcast</option>
              <option value="Design Grafis">Design Grafis</option>
              <option value="Lainnya">Lainnya</option>
            </select>
            <Input placeholder="Cari deskripsi..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
            <Button variant="outline" className="bg-transparent" onClick={fetchData}>Terapkan</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Hasil</CardTitle>
            <Button variant="outline" className="bg-transparent" onClick={exportXlsx}>Export XLSX</Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Memuat...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">Tidak ada data untuk rentang/filter ini.</p>
          ) : (
            <ul className="space-y-3">
              {filtered.map((t) => (
                <li key={t.id} className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="text-sm line-through text-muted-foreground">{t.deskripsi}</div>
                    <div className="flex gap-3 mt-1">
                      {t.jenis ? <Badge variant="secondary">{t.jenis}</Badge> : null}
                      {t.kategori ? <Badge variant="outline">{t.kategori}</Badge> : null}
                      {t.tanggal ? <Badge variant="outline">{t.tanggal}</Badge> : null}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
