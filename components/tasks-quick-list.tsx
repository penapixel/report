"use client"

import { useEffect, useMemo, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import TaskDialog from "./task-dialog"

type Task = {
  id: string
  user_id: string
  tanggal: string // YYYY-MM-DD
  jenis?: string | null
  status: "pending" | "done"
  kategori: string | null
  deskripsi: string | null
  done_at: string | null
  done_by: string | null
}

export default function TasksQuickList({ userId }: { userId: string }) {
  const supabase = useMemo(() => createClient(), [])
  const { toast } = useToast()

  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<Task[]>([])
  const [filter, setFilter] = useState("")
  const [filterJenis, setFilterJenis] = useState<"ALL" | "AFC" | "AqshaMart">("ALL")
  const [filterKategori, setFilterKategori] = useState<"ALL" | "Admin" | "Broadcast" | "Design Grafis" | "Lainnya">("ALL")

  const todayStr = useMemo(() => {
    const d = new Date()
    const mm = String(d.getMonth() + 1).padStart(2, "0")
    const dd = String(d.getDate()).padStart(2, "0")
    return `${d.getFullYear()}-${mm}-${dd}`
  }, [])

  async function fetchData() {
    setLoading(true)
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", userId)
      .eq("tanggal", todayStr)
      .order("created_at", { ascending: false })
    if (error) {
      toast({ title: "Gagal memuat tugas", description: error.message, variant: "destructive" })
    }
    setItems((data as Task[]) || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
    // realtime optional (but only if Realtime enabled on table)
    const channel = supabase
      .channel("tasks-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks", filter: `user_id=eq.${userId}` },
        () => fetchData()
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase()
    let arr = items
    if (filterJenis !== 'ALL') arr = arr.filter((i) => (i.jenis || '') === filterJenis)
    if (filterKategori !== 'ALL') arr = arr.filter((i) => (i.kategori || '') === filterKategori)
    if (q) {
      arr = arr.filter(
        (i) => (i.deskripsi || "").toLowerCase().includes(q) || (i.kategori || "").toLowerCase().includes(q)
      )
    }
    return arr
  }, [items, filter, filterJenis, filterKategori])

  async function toggleDone(task: Task) {
    const toDone = task.status !== "done"
    // optimistic update
    setItems((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: toDone ? "done" : "pending" } : t)))
    const { error } = await supabase
      .from("tasks")
      .update({
        status: toDone ? "done" : "pending",
        done_at: toDone ? new Date().toISOString() : null,
        done_by: toDone ? userId : null
      })
      .eq("id", task.id)
      .eq("user_id", userId)
    if (error) {
      toast({ title: "Gagal mengubah status", description: error.message, variant: "destructive" })
      // revert
      setItems((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t)))
    }
  }

  function onCreated() {
    fetchData()
  }

  // Rutin: quick add dengan 1 klik
  const [jenisQuick, setJenisQuick] = useState<'AFC' | 'AqshaMart'>('AFC')
  async function addRoutine(category: 'Admin' | 'Broadcast') {
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: userId,
        tanggal: todayStr,
        jenis: jenisQuick,
        kategori: category,
        deskripsi: category, // default deskripsi = nama kategori
        status: 'pending'
      })
      .select('*')
      .single()
    if (error) {
      // eslint-disable-next-line no-console
      console.error('[addRoutine] insert error', error)
      toast({ title: 'Gagal menambah tugas rutin', description: error.message, variant: 'destructive' })
      return
    }
    // Update UI segera tanpa menunggu Realtime
    if (data) setItems((prev) => [data as any, ...prev])
    toast({ title: 'Tugas rutin ditambahkan' })
  }

  // Bagi dua: pending vs selesai (hari ini)
  const pendingList = useMemo(() => filtered.filter((t) => t.status !== 'done'), [filtered])
  const doneTodayList = useMemo(
    () => filtered.filter((t) => t.status === 'done' && t.tanggal === todayStr),
    [filtered, todayStr]
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Tugas Hari Ini</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{items.filter((i) => i.status !== "done").length} pending</Badge>
            {/* Quick Jenis */}
            <select
              className="h-9 rounded-md border bg-background px-2 text-sm"
              value={jenisQuick}
              onChange={(e) => setJenisQuick(e.target.value as 'AFC' | 'AqshaMart')}
            >
              <option value="AFC">AFC</option>
              <option value="AqshaMart">AqshaMart</option>
            </select>
            <Button size="sm" variant="outline" onClick={() => addRoutine('Admin')}>+ Admin</Button>
            <Button size="sm" variant="outline" onClick={() => addRoutine('Broadcast')}>+ Broadcast</Button>
            <TaskDialog userId={userId} onCreated={onCreated} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Input placeholder="Cari..." value={filter} onChange={(e) => setFilter(e.target.value)} className="max-w-xs" />
          <select
            className="h-9 rounded-md border bg-background px-2 text-sm"
            value={filterJenis}
            onChange={(e) => setFilterJenis(e.target.value as any)}
          >
            <option value="ALL">Semua Jenis</option>
            <option value="AFC">AFC</option>
            <option value="AqshaMart">AqshaMart</option>
          </select>
          <select
            className="h-9 rounded-md border bg-background px-2 text-sm"
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value as any)}
          >
            <option value="ALL">Semua Kategori</option>
            <option value="Admin">Admin</option>
            <option value="Broadcast">Broadcast</option>
            <option value="Design Grafis">Design Grafis</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat tugas...
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada tugas untuk hari ini.</p>
        ) : (
          <>
          {/* Pending */}
          <div>
            <div className="text-xs uppercase text-muted-foreground mb-2">Pending</div>
            <ul className="space-y-2">
            {pendingList.map((t) => (
              <li key={t.id} className="flex items-start gap-3">
                <Checkbox
                  checked={t.status === "done"}
                  onCheckedChange={() => toggleDone(t)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className={`text-sm ${t.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                    {t.deskripsi || "(Tanpa deskripsi)"}
                  </div>
                  <div className="flex gap-3 mt-1">
                    {t.jenis ? <Badge variant="secondary">{t.jenis}</Badge> : null}
                    {t.kategori ? <Badge variant="outline">{t.kategori}</Badge> : null}
                  </div>
                </div>
              </li>
            ))}
            </ul>
          </div>

          {/* Riwayat Selesai (Hari Ini) */}
          {doneTodayList.length > 0 && (
            <div className="pt-4">
              <div className="text-xs uppercase text-muted-foreground mb-2">Riwayat Selesai (Hari Ini)</div>
              <ul className="space-y-2 opacity-80">
                {doneTodayList.map((t) => (
                  <li key={t.id} className="flex items-start gap-3">
                    <Checkbox
                      checked={true}
                      onCheckedChange={() => toggleDone(t)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="text-sm line-through text-muted-foreground">{t.deskripsi || "(Tanpa deskripsi)"}</div>
                      <div className="flex gap-3 mt-1">
                        {t.jenis ? <Badge variant="secondary">{t.jenis}</Badge> : null}
                        {t.kategori ? <Badge variant="outline">{t.kategori}</Badge> : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
