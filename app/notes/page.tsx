"use client"

import { useEffect, useMemo, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { decryptText, encryptText, fromByteaHex, hashPin, toByteaHex, verifyPin } from "@/lib/crypto/secure-notes"
import { Lock, LockOpen, Plus, RefreshCw } from "lucide-react"

// Type for notes table (single-user)
 type Note = {
  id: string
  owner_id: string
  title: string | null
  content: string | null
  content_enc: string | null // bytea "\\x..."
  enc_salt: string | null
  enc_iv: string | null
  is_private: boolean
  pin_hash: string | null
  is_pinned: boolean
  color: string | null
  created_at: string
  updated_at: string
 }

export default function NotesPage() {
  const supabase = useMemo(() => createClient(), [])
  const { toast } = useToast()

  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<Note[]>([])
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [isPrivate, setIsPrivate] = useState(false)
  const [pin, setPin] = useState("")
  const [filter, setFilter] = useState("")

  async function fetchNotes() {
    setLoading(true)
    const { data: userData } = await supabase.auth.getUser()
    if (!userData?.user) return
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("owner_id", userData.user.id)
      .order("is_pinned", { ascending: false })
      .order("updated_at", { ascending: false })
    if (error) {
      toast({ title: "Gagal memuat catatan", description: error.message, variant: "destructive" })
    }
    setItems((data as Note[]) || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchNotes()
    const channel = supabase
      .channel("notes-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "notes" }, () => fetchNotes())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return items
    return items.filter((n) =>
      (n.title || "").toLowerCase().includes(q) ||
      (n.content || "").toLowerCase().includes(q)
    )
  }, [items, filter])

  async function addNote() {
    const ttl = title.trim()
    const cnt = content.trim()
    if (!ttl && !cnt) return
    const { data: userData } = await supabase.auth.getUser()
    if (!userData?.user) return

    if (!isPrivate) {
      const { error } = await supabase.from("notes").insert({
        owner_id: userData.user.id,
        title: ttl || null,
        content: cnt || null,
        is_private: false
      })
      if (error) toast({ title: "Gagal menyimpan catatan", description: error.message, variant: "destructive" })
    } else {
      if (!pin) {
        toast({ title: "PIN diperlukan untuk catatan privat", variant: "destructive" })
        return
      }
      // encrypt
      const bundle = await encryptText(pin, cnt)
      const pinHash = await hashPin(pin, bundle.salt)
      const { error } = await supabase.from("notes").insert({
        owner_id: userData.user.id,
        title: ttl || null,
        content: null,
        content_enc: toByteaHex(bundle.ciphertext),
        enc_salt: toByteaHex(bundle.salt),
        enc_iv: toByteaHex(bundle.iv),
        pin_hash: pinHash,
        is_private: true
      })
      if (error) toast({ title: "Gagal menyimpan catatan privat", description: error.message, variant: "destructive" })
    }

    // reset form
    setTitle("")
    setContent("")
    setIsPrivate(false)
    setPin("")
    toast({ title: "Catatan disimpan" })
  }

  async function openNote(note: Note) {
    if (!note.is_private) return
    const input = window.prompt("Masukkan PIN untuk membuka catatan") || ""
    if (!input) return
    try {
      const ok = await verifyPin(input, fromByteaHex(note.enc_salt || undefined), note.pin_hash || "")
      if (!ok) {
        toast({ title: "PIN salah", variant: "destructive" })
        return
      }
      const text = await decryptText(input, {
        ciphertext: fromByteaHex(note.content_enc || undefined),
        iv: fromByteaHex(note.enc_iv || undefined),
        salt: fromByteaHex(note.enc_salt || undefined)
      })
      // tampilkan konten
      window.alert(text)
    } catch (e: any) {
      toast({ title: "Gagal membuka catatan", description: e?.message || String(e), variant: "destructive" })
    }
  }

  async function deleteNote(id: string) {
    const yes = window.confirm("Hapus catatan ini?")
    if (!yes) return
    const { error } = await supabase.from("notes").delete().eq("id", id)
    if (error) toast({ title: "Gagal menghapus", description: error.message, variant: "destructive" })
  }

  async function togglePin(id: string, isPinned: boolean) {
    const { error } = await supabase.from("notes").update({ is_pinned: !isPinned }).eq("id", id)
    if (error) toast({ title: "Gagal mengubah pin", description: error.message, variant: "destructive" })
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Catatan</h1>
        <Button variant="outline" className="bg-transparent" onClick={fetchNotes}>
          <RefreshCw className="h-4 w-4 mr-2" /> Muat Ulang
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Buat Catatan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Judul (opsional)" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea placeholder="Isi catatan..." value={content} onChange={(e) => setContent(e.target.value)} />
          <div className="flex items-center gap-3">
            <Checkbox id="priv" checked={isPrivate} onCheckedChange={(v) => setIsPrivate(Boolean(v))} />
            <label htmlFor="priv" className="text-sm">Catatan privat (menggunakan PIN)</label>
            {isPrivate ? (
              <div className="flex items-center gap-2">
                <Input type="password" placeholder="PIN" className="w-32" value={pin} onChange={(e) => setPin(e.target.value)} />
                <Badge variant="outline" className="gap-1"><Lock className="h-3 w-3"/>Terkunci</Badge>
              </div>
            ) : (
              <Badge variant="secondary" className="gap-1"><LockOpen className="h-3 w-3"/>Umum</Badge>
            )}
            <div className="flex-1" />
            <Button onClick={addNote} disabled={isPrivate && !pin}>
              <Plus className="h-4 w-4 mr-2" /> Simpan
            </Button>
          </div>
        </CardContent>
      </Card>

      <Input placeholder="Cari catatan..." value={filter} onChange={(e) => setFilter(e.target.value)} />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">Memuat...</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada catatan</p>
        ) : (
          filtered.map((n) => (
            <Card key={n.id} className={n.is_pinned ? "border-emerald-500/50" : ""}>
              <CardHeader>
                <CardTitle className="text-base flex items-center justify-between">
                  <span>{n.title || "(Tanpa judul)"}</span>
                  <div className="flex items-center gap-2">
                    {n.is_private ? <Badge variant="outline">Privat</Badge> : <Badge variant="secondary">Umum</Badge>}
                    <Button size="sm" variant="ghost" onClick={() => togglePin(n.id, n.is_pinned)}>{n.is_pinned ? "Unpin" : "Pin"}</Button>
                    <Button size="sm" variant="destructive" onClick={() => deleteNote(n.id)}>Hapus</Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {n.is_private ? (
                  <Button variant="outline" onClick={() => openNote(n)}>Buka (PIN)</Button>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{n.content}</p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
