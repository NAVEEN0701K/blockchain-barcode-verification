"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AlertCircle, Upload, Loader2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

// Add TypeScript declaration for BarcodeDetector
declare global {
  interface Window {
    BarcodeDetector: any;
  }
}

interface BarcodeUploadProps {
  onScan: (code: string) => void
}

export function BarcodeUpload({ onScan }: BarcodeUploadProps) {
  const [error, setError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [detector, setDetector] = useState<any | null>(null)

  // Initialize barcode detector
  useEffect(() => {
    if (!("BarcodeDetector" in window)) {
      setError("Barcode detection is not supported in this browser.")
      return
    }

    try {
      const newDetector = new window.BarcodeDetector({
        formats: ["qr_code", "ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "code_93", "data_matrix"],
      })
      setDetector(newDetector)
    } catch (err) {
      setError("Failed to initialize barcode detector.")
      console.error(err)
    }
  }, [])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!detector || !canvasRef.current) {
      setError("Barcode detector not initialized")
      return
    }

    setError(null)
    setIsProcessing(true)

    try {
      // Create an image from the uploaded file
      const img = new Image()
      img.src = URL.createObjectURL(file)
      
      await new Promise((resolve) => {
        img.onload = resolve
      })

      // Draw the image on the canvas
      const canvas = canvasRef.current
      const context = canvas.getContext("2d")
      
      if (!context) {
        throw new Error("Could not get canvas context")
      }
      
      // Set canvas dimensions to match image
      canvas.width = img.width
      canvas.height = img.height
      
      // Draw image to canvas
      context.drawImage(img, 0, 0, img.width, img.height)
      
      // Detect barcodes
      const barcodes = await detector.detect(canvas)
      
      if (barcodes.length > 0) {
        // Call onScan with the barcode value
        onScan(barcodes[0].rawValue)
      } else {
        setError("No barcode detected in the image. Please try another image.")
      }
    } catch (err) {
      console.error("Error processing barcode image:", err)
      setError("Failed to process the image. Please try again.")
    } finally {
      setIsProcessing(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md border-gray-300 bg-gray-50">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          
          {isProcessing ? (
            <div className="flex flex-col items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
              <p className="text-sm text-gray-500">Processing image...</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center mb-2">
                <Upload className="h-8 w-8 text-gray-400 mr-2" />
                <svg viewBox="0 0 24 24" className="h-8 w-8 text-gray-400 ml-2">
                  <path fill="currentColor" d="M3,11H5V13H3V11M11,5H13V7H11V5M9,11H13V15H11V13H9V11M15,11H17V13H19V11H21V13H19V15H21V19H19V21H17V19H13V21H11V17H15V15H17V13H15V11M19,19V15H17V19H19M15,3H21V9H15V3M17,5V7H19V5H17Z" />
                </svg>
              </div>
              <p className="text-sm font-medium mb-1">Upload Barcode or QR Code</p>
              <p className="text-xs text-gray-500 mb-4 text-center">
                Upload an image containing a barcode or QR code to verify the product
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={triggerFileInput} variant="default">
                  Select Image
                </Button>
              </div>
              <div className="mt-4 text-xs text-gray-500">
                <p>Supported formats: QR Code, EAN, UPC, Code 128, Code 39, Code 93, Data Matrix</p>
              </div>
            </>
          )}
        </div>
        
        {/* Hidden canvas for barcode detection */}
        <canvas ref={canvasRef} className="hidden" />
      </CardContent>
    </Card>
  )
}
