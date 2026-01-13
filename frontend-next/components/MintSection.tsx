'use client'

import { useState, useEffect } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import GenesisPassABI from '@/abis/GenesisPass.json'

// 替换你的合约地址
const CONTRACT_ADDRESS = '0x5680B613fA161ee818fb4c20cB7EA63aEa36Bb5e' as `0x${string}`

export default function MintSection() {
  const [mounted, setMounted] = useState(false)
  
  // 1. 获取账号信息
  const { address, isConnected } = useAccount()

  useEffect(() => setMounted(true), [])

  // 2. 读取合约
  const { data: maxSupply } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: GenesisPassABI.abi,
    functionName: 'MAX_SUPPLY',
  })

  const { data: mintedCount, refetch: refetchCount } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: GenesisPassABI.abi,
    functionName: 'mintedCount',
  })

  const { data: userBalance, refetch: refetchBalance } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: GenesisPassABI.abi,
    functionName: 'balanceOf',
    // ✅ 关键点：这里使用了 address，所以 TS 6133 报错会消失
    args: address ? [address, 1n] : undefined,
    query: { 
      // ✅ 这里使用了 isConnected
      enabled: !!address && isConnected 
    }
  })

  // 3. 写入合约
  const { writeContract, data: hash, isPending: isMinting, error: writeError } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  })

  useEffect(() => {
    if (isConfirmed) {
      refetchCount()
      refetchBalance()
    }
  }, [isConfirmed, refetchCount, refetchBalance])

  const handleMint = () => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: GenesisPassABI.abi,
      functionName: 'mintPass',
      args: [],
    })
  }

  if (!mounted) return null

  // 计算进度
  const progress = (Number(mintedCount || 0) / Number(maxSupply || 1)) * 100

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-md w-full">
      <h2 className="text-2xl font-bold mb-6 text-center">Genesis Pass</h2>
      
      <div className="flex justify-center mb-8">
        <appkit-button />
      </div>

      {isConnected && address ? (
        <div className="space-y-6">
          {/* 这里显示地址，再次确保 address 被使用 */}
          <p className="text-xs text-center text-gray-400">
            Wallet: {address.slice(0,6)}...{address.slice(-4)}
          </p>

          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="flex justify-between text-sm text-gray-500 mb-2">
              <span>Progress</span>
              <span>{Number(mintedCount || 0)} / {Number(maxSupply || 0)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-black h-2 rounded-full transition-all duration-500" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {Number(userBalance || 0) > 0 ? (
            <div className="p-4 bg-green-50 text-green-700 rounded-xl text-center font-bold border border-green-100">
              🎉 您已拥有 Pass 卡
            </div>
          ) : (
            <button
              onClick={handleMint}
              disabled={isMinting || isConfirming}
              className="w-full py-4 bg-black text-white rounded-xl font-bold hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isMinting ? '钱包确认中...' : isConfirming ? '正在上链...' : '立即免费 Mint'}
            </button>
          )}

          {writeError && (
            <p className="text-red-500 text-xs text-center">
              {(writeError as any).shortMessage || writeError.message}
            </p>
          )}
        </div>
      ) : (
        <p className="text-center text-gray-400 text-sm">连接钱包查看您的资格</p>
      )}
    </div>
  )
}