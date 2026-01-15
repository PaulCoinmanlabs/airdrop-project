import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("CoinmanlabsToken", function () {
  async function deployFixture() {
    const [owner, terasuryAddress, user1, user2] = await ethers.getSigners();

    const CoinmanlabsToken = await ethers.getContractFactory(
      "CoinmanlabsTokens"
    );
    const cnl = await CoinmanlabsToken.deploy(terasuryAddress.address);

    return { cnl, terasuryAddress, user1, user2, owner };
  }

  it("Should The correct names and quantities ", async function () {
    const { cnl } = await loadFixture(
      deployFixture
    );

    expect(await cnl.name()).to.equal("CoinmanlabsToken");
    expect(await cnl.symbol()).to.equal("CNL");
    expect(await cnl.totalSupply()).to.equal(ethers.parseEther("1000000"));
  });

  it("Should charge 5% tax on normal transfer" , async function() {
    const { cnl, terasuryAddress, user1, user2, owner } = await loadFixture(
      deployFixture
    );


    // 先从owner向user1转1000个 因为owner默认就在白名单所以不会扣税
    await cnl.transfer(user1.address, ethers.parseEther("1000"))
     
    // 在从user1向user2转100个 现在的税在5% 所以user应该收到95个 国库合约收到5个
    await cnl.connect(user1).transfer(user2.address, ethers.parseEther("100"))

    expect(await cnl.balanceOf(user2.address)).to.equal(ethers.parseEther("95"))

    expect(await cnl.balanceOf(terasuryAddress)).to.equal(ethers.parseEther("5"))
    
  })
});
