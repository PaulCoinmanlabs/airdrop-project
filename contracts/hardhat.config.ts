import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";

dotenv.config();

const config: HardhatUserConfig = {
  solidity: "0.8.28",
  networks:{
    bscTest: {
      url: "https://bsc-testnet.publicnode.com",
      accounts:  ['bade4bbc9be19f29d2f10'],
      chainId: 97,
      gasPrice: 20000000000,
    }
  }
};

export default config;
