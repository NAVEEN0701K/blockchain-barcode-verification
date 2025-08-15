"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Download, QrCode } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function QRCodeGenerator() {
  const [productId, setProductId] = useState("")
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const generateQRCode = async () => {
    if (!productId.trim()) {
      setError("Please enter a product ID or barcode number")
      return
    }

    setError(null)
    setIsGenerating(true)

    try {
      // Use Google Charts API to generate QR code
      const qrCodeApiUrl = `https://chart.googleapis.com/chart?cht=qr&chs=250x250&chl=${encodeURIComponent(
        productId
      )}&choe=UTF-8`
      
      setQrCodeUrl(qrCodeApiUrl)
    } catch (err) {
      console.error("Error generating QR code:", err)
      setError("Failed to generate QR code. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadQRCode = () => {
    if (!qrCodeUrl) return

    // Create a temporary link element
    const link = document.createElement("a")
    link.href = qrCodeUrl
    link.download = `qrcode-${productId.replace(/[^a-zA-Z0-9]/g, "-")}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl">QR Code Generator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="product-id">Product ID or Barcode Number</Label>
          <Input
            id="product-id"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            placeholder="Enter product ID or barcode number"
          />
        </div>

        <Button
          onClick={generateQRCode}
          disabled={isGenerating || !productId.trim()}
          className="w-full"
        >
          <QrCode className="mr-2 h-4 w-4" />
          Generate QR Code
        </Button>

        {qrCodeUrl && (
          <div className="mt-6 flex flex-col items-center space-y-4">
            <div className="border p-4 rounded-md bg-white">
              <img src={qrCodeUrl} alt="QR Code" width={250} height={250} />
            </div>
            <Button onClick={downloadQRCode} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Download QR Code
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
