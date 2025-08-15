"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useAccount, useConnect, useDisconnect } from "wagmi"
import { Loader2, LogOut, Wallet } from "lucide-react"

export function ConnectButton() {
  const { address, isConnected } = useAccount()
  const { connect, isPending: isLoading, connectors } = useConnect()
  const { disconnect } = useDisconnect()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration errors
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  // Find the injected connector
  const connector = connectors[0]

  if (isConnected) {
    return (
      <Button variant="outline" className="flex items-center gap-2" onClick={() => disconnect()}>
        <Wallet className="h-4 w-4" />
        {address?.slice(0, 6)}...{address?.slice(-4)}
        <LogOut className="h-4 w-4 ml-2" />
      </Button>
    )
  }

  return (
    <Button variant="outline" disabled={isLoading} onClick={() => connector && connect({ connector })}>
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Connecting
        </>
      ) : (
        <>
          <Wallet className="mr-2 h-4 w-4" />
          Connect MetaMask
        </>
      )}
    </Button>
  )
}
