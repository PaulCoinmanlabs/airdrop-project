import { cookieStorage, createStorage } from "wagmi";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { bscTestnet } from "@reown/appkit/networks";

export const projectId = "8877fa6f3ab6b891a7824611643483";

export const wagmiAdapter = new WagmiAdapter({
  projectId,
  storage: createStorage({
    storage: cookieStorage,
  }),
  networks: [bscTestnet],
  ssr: true,
});
export const config = wagmiAdapter.wagmiConfig;