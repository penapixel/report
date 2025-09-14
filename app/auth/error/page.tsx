import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"
import Link from "next/link"

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>
}) {
  const params = await searchParams

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="bg-red-100 text-red-600 p-3 rounded-lg">
                <AlertTriangle className="h-8 w-8" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">Terjadi Kesalahan</h1>
            <p className="text-muted-foreground">Maaf, ada masalah dengan autentikasi</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-destructive">Error Autentikasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {params?.error ? (
                <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
                  <p className="text-sm text-destructive">Kode error: {params.error}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Terjadi kesalahan yang tidak diketahui.</p>
              )}

              <div className="space-y-2">
                <h4 className="font-medium">Solusi yang bisa dicoba:</h4>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Periksa koneksi internet Anda</li>
                  <li>Coba login ulang dengan kredensial yang benar</li>
                  <li>Pastikan email sudah dikonfirmasi</li>
                  <li>Hubungi administrator jika masalah berlanjut</li>
                </ul>
              </div>

              <div className="flex gap-2 pt-4">
                <Link href="/auth/login" className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent">
                    Coba Login Lagi
                  </Button>
                </Link>
                <Link href="/auth/sign-up" className="flex-1">
                  <Button className="w-full">Daftar Baru</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
