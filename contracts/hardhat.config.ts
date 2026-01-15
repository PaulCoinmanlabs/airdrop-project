import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
// import * as dotenv from "dotenv";

// dotenv.config();

const config: HardhatUserConfig = {
  solidity: "0.8.28",
  networks:{
    bscTest: {
      url: "https://shy-indulgent-sea.bsc-testnet.quiknode.pro/96e4afdcaa06ddf90485028982b3e5227c79e17b",
      accounts:  ['0x6824db0f84d9122fe116f7dbf2576939ed56b262af2bade4bbc9be19f29d2f10'],
      chainId: 97,
      gasPrice: 20000000000,
    }
  }
};

export default config;
