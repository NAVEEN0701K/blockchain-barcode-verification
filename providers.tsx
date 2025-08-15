"use client"

import React from "react"
import { createConfig, WagmiConfig } from "wagmi"
import { http } from "viem"
import { mainnet } from "viem/chains"
import { injected } from "@wagmi/connectors"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

// Create a client for react-query
const queryClient = new QueryClient()

// Configure wagmi client with only the InjectedConnector (MetaMask)
const config = createConfig({
  chains: [mainnet],
  transports: {
    [mainnet.id]: http(),
  },
  connectors: [
    injected(),
  ],
})

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiConfig config={config}>{children}</WagmiConfig>
    </QueryClientProvider>
  )
}
