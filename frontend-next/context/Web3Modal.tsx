"use client";

import { ReactNode } from "react";
import { wagmiAdapter, projectId } from "@/config";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CreateAppKit } from "@reown/appkit/react";
import { bscTestnet } from "viem/chains";
import { WagmiProvider } from "wagmi";
import { createAppKit } from "@reown/appkit";

const queryClient = new QueryClient();

createAppKit({
  adapters: [wagmiAdapter],
  projectId,
  networks: [bscTestnet],
  defaultNetwork: bscTestnet,
  metadata: {
    name: "Genesis Airdrop",
    description: "Genesis Airdrop DApp",
    url: "https://your-dapp-url.com",
    icons: ["https://your-dapp-url.com/icon.png"],
  },
  themeMode: "light",
});

export default function Web3ModalProvider({ children, initialState }: {
    children: ReactNode;
    initialState?: any;
  }) {
    return (
        <WagmiProvider config={wagmiAdapter.wagmiConfig} initialState={initialState}>
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        </WagmiProvider>
    )
};
