import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Web3ModalProvider from "@/context/Web3Modal";
import { headers } from "next/headers";
import { cookieToInitialState } from "wagmi";
import { wagmiAdapter } from "@/config";

const inter = Inter({subsets: ["latin"]});


export const metadata: Metadata = {
  title: "Genesis Airdrop",
  description: "Genesis Airdrop DApp",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  const headersData = await headers();
  const cookies = headersData.get("cookie") || "";
  // 4. 将 cookie 转换成 wagmi 的初始状态 (解决 SSR 闪烁)
  const initialState = cookieToInitialState(wagmiAdapter.wagmiConfig, cookies)
  return (
    <html lang="en">
      <body
        className={inter.className}
      >
        <Web3ModalProvider initialState={initialState}>
          {children}
        </Web3ModalProvider>
      </body>
    </html>
  );
}
