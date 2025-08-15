"use client"

import { useEffect, useRef, useState } from "react"
import { BarcodeDetector } from "barcode-detector"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AlertCircle, Camera } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface BarcodeScannerProps {
  onScan: (code: string) => void
}

export function BarcodeScanner({ onScan }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [hasCamera, setHasCamera] = useState(true)
  const [isScanning, setIsScanning] = useState(false)
  const [detector, setDetector] = useState<BarcodeDetector | null>(null)

  useEffect(() => {
    // Check if BarcodeDetector is supported
    if (!("BarcodeDetector" in window)) {
      setError("Barcode detection is not supported in this browser.")
      return
    }

    // Initialize the detector
    const initDetector = async () => {
      try {
        const formats = await BarcodeDetector.getSupportedFormats()
        const newDetector = new BarcodeDetector({
          formats: ["qr_code", "ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "code_93", "data_matrix"],
        })
        setDetector(newDetector)
      } catch (err) {
        setError("Failed to initialize barcode detector.")
        console.error(err)
      }
    }

    initDetector()

    return () => {
      // Clean up video stream when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        const tracks = stream.getTracks()
        tracks.forEach((track) => track.stop())
      }
    }
  }, [])

  const startCamera = async () => {
    setError(null)
    setIsScanning(true)

    try {
      const constraints = {
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
        scanBarcode()
      }
    } catch (err) {
      console.error("Error accessing camera:", err)
      setError("Could not access the camera. Please ensure camera permissions are granted.")
      setHasCamera(false)
      setIsScanning(false)
    }
  }

  const scanBarcode = () => {
    if (!detector || !videoRef.current || !canvasRef.current) return

    const canvas = canvasRef.current
    const video = videoRef.current
    const context = canvas.getContext("2d")

    if (!context) return

    const checkVideo = () => {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        // Set canvas dimensions to match video
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        // Draw video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height)

        // Detect barcodes
        detector
          .detect(canvas)
          .then((barcodes) => {
            if (barcodes.length > 0) {
              // Stop video stream
              const stream = video.srcObject as MediaStream
              const tracks = stream.getTracks()
              tracks.forEach((track) => track.stop())

              // Call onScan with the barcode value
              onScan(barcodes[0].rawValue)
              setIsScanning(false)
            } else {
              // Continue scanning
              requestAnimationFrame(checkVideo)
            }
          })
          .catch((err) => {
            console.error("Barcode detection error:", err)
            requestAnimationFrame(checkVideo)
          })
      } else {
        requestAnimationFrame(checkVideo)
      }
    }

    requestAnimationFrame(checkVideo)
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

        <div className="relative aspect-video bg-black rounded-md overflow-hidden">
          {!isScanning ? (
            <div className="absolute inset-0 flex items-center justify-center">
              {hasCamera ? (
                <Button onClick={startCamera} className="flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  Start Camera
                </Button>
              ) : (
                <div className="text-white text-center p-4">Camera access is required for scanning</div>
              )}
            </div>
          ) : (
            <>
              <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2/3 h-1/2 border-2 border-white/50 rounded-lg"></div>
              </div>
              <div className="absolute bottom-4 left-0 right-0 text-center text-white text-sm">
                Position barcode within the frame
              </div>
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </CardContent>
    </Card>
  )
}
