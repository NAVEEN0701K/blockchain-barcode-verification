"use client"

import { useState } from "react"
import { BarcodeScanner } from "@/components/barcode-scanner"
import { BarcodeUpload } from "@/components/barcode-upload"
import { QRCodeGenerator } from "@/components/qr-code-generator"
import { BlockchainBarcodeGenerator } from "@/components/blockchain-barcode-generator"
import { VerificationResult } from "@/components/verification-result"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AdminDashboard } from "@/components/admin-dashboard"
import { ConnectButton } from "@/components/connect-button"
import { useAccount } from "wagmi"

export default function Home() {
  const [scannedCode, setScannedCode] = useState<string | null>(null)
  const [verificationResult, setVerificationResult] = useState<any | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [verificationMethod, setVerificationMethod] = useState<"scan" | "upload" | null>(null)
  const { isConnected } = useAccount()

  const handleScan = (code: string) => {
    setScannedCode(code)
    setIsScanning(false)
    // This would be replaced with actual verification logic
    verifyProduct(code)
  }

  const verifyProduct = async (code: string) => {
    try {
      const response = await fetch(`/api/verify?code=${encodeURIComponent(code)}`)
      const data = await response.json()
      setVerificationResult(data)
    } catch (error) {
      console.error("Verification error:", error)
      setVerificationResult({
        isAuthentic: false,
        error: "Failed to verify product. Please try again.",
      })
    }
  }

  const startScanning = () => {
    setVerificationMethod("scan")
    setIsScanning(true)
    setScannedCode(null)
    setVerificationResult(null)
  }

  const startUpload = () => {
    setVerificationMethod("upload")
    setIsScanning(false)
    setScannedCode(null)
    setVerificationResult(null)
  }

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">Blockchain Barcode Verification</h1>

        <div className="flex justify-end mb-6">
          <ConnectButton />
        </div>

        <Tabs defaultValue="verify" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="verify">Verify Product</TabsTrigger>
            <TabsTrigger value="generate">Generate QR Code</TabsTrigger>
            <TabsTrigger value="blockchain">Blockchain Barcode</TabsTrigger>
            <TabsTrigger value="admin" disabled={!isConnected}>
              Admin Dashboard
            </TabsTrigger>
          </TabsList>

          <TabsContent value="verify" className="mt-6">
            <div className="flex flex-col items-center space-y-6">
              {!verificationMethod && !scannedCode && (
                <div className="text-center p-8 border rounded-lg bg-muted w-full">
                  <p className="mb-4">Choose a method to verify product authenticity</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button onClick={startScanning}>Scan with Camera</Button>
                    <Button onClick={startUpload} variant="outline">Upload Barcode Image</Button>
                  </div>
                </div>
              )}

              {verificationMethod === "scan" && (
                <div className="w-full max-w-md">
                  <BarcodeScanner onScan={handleScan} />
                  <div className="mt-4 text-center">
                    <Button variant="ghost" onClick={() => setVerificationMethod(null)}>Cancel</Button>
                  </div>
                </div>
              )}

              {verificationMethod === "upload" && (
                <div className="w-full max-w-md">
                  <BarcodeUpload onScan={handleScan} />
                  <div className="mt-4 text-center">
                    <Button variant="ghost" onClick={() => setVerificationMethod(null)}>Cancel</Button>
                  </div>
                </div>
              )}

              {scannedCode && !verificationResult && (
                <div className="text-center">
                  <p>Verifying code: {scannedCode}</p>
                  <div className="mt-4 animate-pulse">Processing...</div>
                </div>
              )}

              {verificationResult && (
                <VerificationResult
                  result={verificationResult}
                  scannedCode={scannedCode || ""}
                  onScanAgain={() => setVerificationMethod(null)}
                />
              )}
            </div>
          </TabsContent>

          <TabsContent value="generate" className="mt-6">
            <div className="max-w-md mx-auto">
              <QRCodeGenerator />
            </div>
          </TabsContent>

          <TabsContent value="blockchain" className="mt-6">
            <BlockchainBarcodeGenerator />
          </TabsContent>

          <TabsContent value="admin" className="mt-6">
            <AdminDashboard />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
