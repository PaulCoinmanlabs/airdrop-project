import { ethers } from "hardhat";
import keccak256 from "keccak256";
import MerkleTree from "merkletreejs";

async function main() {
  console.log(
    "=========================开始生成Merkle数据============================="
  );

  const users = [
    {
      address: "0xfefa4f4aebb13eb5ac5ffb7374ea6c2478e350",
      amount: ethers.parseEther("100"),
    },
  ];

  const leaves = users.map((user) => {
    return ethers.solidityPackedKeccak256(
      ["address", "uint256"],
      [user.address, user.amount]
    );
  });

  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
  const root = tree.getHexRoot();
  console.log(" Merkle Root:", root);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
