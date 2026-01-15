import { artifacts, ethers } from "hardhat";
import fs from "fs";

const NFT_ADDRESS = "0x5680B613fA161ee818fb4c20cB7EA63aEa36Bb5e";
//公共节点（比如 bsc-testnet.publicnode.com）为了防止被滥用，限制了单次查询的区块范围
// （通常是 50,000 个块）。而 BSC 测试网现在的区块高度已经超过 4000 万了，如果你从 0 查到最新，肯定会被拒绝。
// 分批拉取 (Batching) 我们需要修改脚本，让它一段一段地去查（比如每次查 2 万个块），最后把结果拼起来。关键点： 为了节省时间，你需要知道你的合约是哪一个区块部署的（Start Block）。如果不指定，从 0 开始查会跑好几个小时。
const DEPLOY_BLOCK = 84179136;

const BATCH_SIZE = 20000;

async function main() {
  console.log(
    "==========================采用分批次快照开始==============================="
  );

  const GenesisPass = await ethers.getContractFactory("GenesisPass");
  const nft = GenesisPass.attach(NFT_ADDRESS);

  const currentBlock = await ethers.provider.getBlockNumber(); // 获取到当前区块
  console.log(
    `当前区块高度是 ${currentBlock} 部署合约区块高度是 ${DEPLOY_BLOCK}`
  );

  let allEvents: any = [];
  let fromBlock = DEPLOY_BLOCK;

  // 循环遍历从部署到当前区块的元素来获取到相应的事件
  while (fromBlock < currentBlock) {
    let toBlock = fromBlock + BATCH_SIZE;
    if (toBlock >= currentBlock) {
      toBlock = currentBlock;
    }
    console.log(`查询区块事件从 ${fromBlock} 到 ${toBlock}`);

    try {
      const events = await nft.queryFilter(
        nft.filters.TransferSingle(),
        fromBlock,
        toBlock
      );
      allEvents = allEvents.concat(events);
    } catch (e) {
      console.error(`查询 ${fromBlock} 到 ${toBlock} 区块出错 等待重试`);
      console.log(e)
      // 这地方会有一个报错 如果时间比较久 ProviderError: History has been pruned for this block. To remove restrictions, order a dedicated full node here: https://www.allnodes.com/bnb/host
      // 如果你必须查很久以前的数据，你需要一个 归档节点 (Archive Node)。归档节点保存了从创世区块开始的所有历史数据。 如果你必须查很久以前的数据（比如你在做一个真实的空投项目），你需要一个 归档节点 (Archive Node)。归档节点保存了从创世区块开始的所有历史数据。
      await new Promise((r) => setTimeout(r, 1000));
      continue;
    }

    fromBlock = toBlock + 1
  }
  
  console.log(`链上共查询到 ${allEvents.length} 笔TransferSingle 事件`)

  const balances: {[address:string]: number} = {}

  for(const event of allEvents){
    const args = (event as any).args
    const from = args[1]
    const to = args[2]
    const id = args[3]
    const amount = Number(args[4])

    if(id.toString() !== '1') continue

    if(from !== ethers.ZeroAddress){
        balances[from] = (balances[from] || 0) - amount
    }

    if(to !== ethers.ZeroAddress){
        balances[to] = (balances[to] || 0) + amount;
    }

   const holders = Object.entries(balances).filter(([_, balances]) => balances > 0).map(([address, balance]) =>({
    address,
    amount: balance,
    airdropAmont: balance * 1000
   }))

   console.log(`有效持有人 ${holders.length}`)

   fs.writeFileSync("holder.json", JSON.stringify(holders, null, 2))
  }
}

main().catch((error) => {
  console.log(error);
  process.exitCode = 1;
});
