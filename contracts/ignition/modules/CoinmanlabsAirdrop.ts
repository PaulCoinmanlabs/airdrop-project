import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const CoinmanlabsAirdropModule = buildModule("CoinmanlabsAirdrop", (m) => {
   const root = "0x24783af30011ab692682ce8152325878111af265d85ea007ec914a6a7a230e74"

  const CoinmanlabsAirdrop = m.contract("CoinmanlabsAirdrop", ["0x450911d1b4903Ae1023133AE891f534269F87390",root]);

  return { CoinmanlabsAirdrop };
});

export default CoinmanlabsAirdropModule;