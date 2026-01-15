import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const CoinmanlabsTokensModule = buildModule("CoinmanlabsTokensModule", (m) => {
    const deployer = m.getAccount(0);

  const CoinmanlabsTokens = m.contract("CoinmanlabsTokens", [deployer]);

  return { CoinmanlabsTokens };
});

export default CoinmanlabsTokensModule;