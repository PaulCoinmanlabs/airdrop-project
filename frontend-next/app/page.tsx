import MintSection from "@/components/MintSection";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="mb-10 text-center">
        <h1 className="text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-500">
          Airdrop Project
        </h1>
        <p className="text-gray-500">GenesisPass</p>
      </div>
      
      <MintSection />
    </main>
  );
}