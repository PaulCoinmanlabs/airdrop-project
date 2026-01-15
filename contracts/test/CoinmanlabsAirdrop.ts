import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";
import keccak256 from "keccak256";
import MerkleTree from "merkletreejs";

describe("Coinmanlabs Airdrop Integration Test", function () {
  async function deployFixture() {
    const [owner, terasuryAddress, user1, user2, maliciousUser] =
      await ethers.getSigners();

    const CoinmanlabsToken = await ethers.getContractFactory(
      "CoinmanlabsTokens"
    );
    const cnl = await CoinmanlabsToken.deploy(terasuryAddress.address);

    // 构造默克尔树数据
    const users = [
      { address: user1.address, amount: ethers.parseEther("100") },
      { address: user1.address, amount: ethers.parseEther("50") },
    ];

    const leaves = users.map((user) => {
      return ethers.solidityPackedKeccak256(
        ["address", "uint256"],
        [user.address, user.amount]
      );
    });

    const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
    const root = tree.getHexRoot();

    // 部署空投合约
    const CoinmanlabsAirdrop = await ethers.getContractFactory(
      "CoinmanlabsAirdrop"
    );
    const airdrop = await CoinmanlabsAirdrop.deploy(cnl.getAddress(), root);
    const airdropAddress = airdrop.getAddress();

    // 给合约转1000个作为合约的奖池
    await cnl.transfer(airdrop, ethers.parseEther("1000"));

    await cnl.setExcludedFromTax(airdropAddress, true);

    const leafUser1 = leaves[0];
    const proofUser1 = tree.getHexProof(leafUser1);

    return {
      cnl,
      airdrop,
      owner,
      terasuryAddress,
      user1,
      user2,
      maliciousUser,
      tree,
      root,
      proofUser1,
    };
  }

  describe("Deployment", function () {
    it("Should set the correct Merkle Root", async function () {
      const { airdrop, root } = await loadFixture(deployFixture);

      expect(await airdrop.merkleRoot()).to.equal(root);
    });
    it("Airdrop contract should have founds", async function () {
      const { cnl, airdrop } = await loadFixture(deployFixture);

      expect(await cnl.balanceOf(await airdrop.getAddress())).to.equal(
        ethers.parseEther("1000")
      );
    });
    it("Airdrop contract should be excluded from tax", async function () {
      const { cnl, airdrop } = await loadFixture(deployFixture);

      expect(await cnl.isExcludedGromTax(await airdrop.getAddress())).to.be
        .true;
    });
  });

  describe("Claiming", function () {
    it("User1 should claim successfuly no tax", async function () {
      const { cnl, airdrop, user1, proofUser1 } = await loadFixture(
        deployFixture
      );
      const claimAmount = ethers.parseEther("100");
      // 执行领取 检查是否触发了 Claimed 事件
      await expect(airdrop.connect(user1).claimAirdrop(claimAmount, proofUser1))
        .to.emit(airdrop, "Claimed")
        .withArgs(user1.address, claimAmount);
      // 检查余额 因为空投合约在白名单，所以 user1 应该收到全额 100 个，没有被扣 5%
      expect(await cnl.balanceOf(user1.address)).to.be.equal(claimAmount);
    });

    it("Should fail if user1 tries to claim twice", async function () {
      const { cnl, airdrop, user1, proofUser1 } = await loadFixture(
        deployFixture
      );
      const claimAmount = ethers.parseEther("100");
      // 执行领取 检查是否触发了 Claimed 事件
      await airdrop.connect(user1).claimAirdrop(claimAmount, proofUser1);

      await expect(
        airdrop.connect(user1).claimAirdrop(claimAmount, proofUser1)
      ).to.be.revertedWith("Airdrop: Already claimed");
    });

    it("Should fail if Mailcious User tries to replay User1`s proof", async function () {
      const { cnl, airdrop, maliciousUser, proofUser1 } = await loadFixture(
        deployFixture
      );
      const claimAmount = ethers.parseEther("100");
      // 执行领取 检查是否触发了 Claimed 事件
      await airdrop
        .connect(maliciousUser)
        .claimAirdrop(claimAmount, proofUser1);

      await expect(
        airdrop.connect(maliciousUser).claimAirdrop(claimAmount, proofUser1)
      ).to.be.revertedWith("Airdrop: Invaild proof");
    });

    it("Should fail if User1 tries to modify amount", async function () {
      const { cnl, airdrop, user1, proofUser1 } = await loadFixture(
        deployFixture
      );
      const claimAmount = ethers.parseEther("101");
      // 执行领取 检查是否触发了 Claimed 事件
      await airdrop.connect(user1).claimAirdrop(claimAmount, proofUser1);

      await expect(
        airdrop.connect(user1).claimAirdrop(claimAmount, proofUser1)
      ).to.be.revertedWith("Airdrop: Invalid proof");
    });
  });
  describe("Admin Functions", function () {
    it("Admin can withdraw remaining tokens", async function () {
      const { cnl, airdrop, owner } = await loadFixture(deployFixture);

      const balanceBefore = await cnl.balanceOf(owner.address);

      // 提款 1000 个
      await airdrop.withdrawTokens(ethers.parseEther("1000"));

      const balanceAfter = await cnl.balanceOf(owner.address);

      // 验证钱回到了 owner 手里
      expect(balanceAfter - balanceBefore).to.equal(ethers.parseEther("1000"));
    });
  });
});
