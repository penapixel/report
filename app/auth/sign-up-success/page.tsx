import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Mail, CheckCircle } from "lucide-react"
import Link from "next/link"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="bg-green-100 text-green-600 p-3 rounded-lg">
                <CheckCircle className="h-8 w-8" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">Pendaftaran Berhasil!</h1>
            <p className="text-muted-foreground">Periksa email Anda untuk konfirmasi</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Konfirmasi Email
              </CardTitle>
              <CardDescription>Langkah terakhir untuk mengaktifkan akun Anda</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-sm text-blue-800">
                  Kami telah mengirimkan email konfirmasi ke alamat email yang Anda daftarkan. Silakan periksa inbox
                  (dan folder spam) Anda, lalu klik link konfirmasi untuk mengaktifkan akun.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Langkah selanjutnya:</h4>
                <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                  <li>Buka email dari sistem Laporan Kerja</li>
                  <li>Klik link "Konfirmasi Email"</li>
                  <li>Anda akan diarahkan kembali ke sistem</li>
                  <li>Mulai membuat laporan kerja pertama Anda!</li>
                </ol>
              </div>

              <div className="pt-4">
                <Link href="/auth/login">
                  <Button className="w-full">Kembali ke Halaman Login</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
