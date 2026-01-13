import { loadFixture, time } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("GenesisPass SBT", function () {
  async function deployFixture() {
    const [owner, otherAccount] = await ethers.getSigners();
    
    const startTime = await time.latest()
    
    // const startTime = Math.floor(Date.now() / 1000);
    const GenesisPass = await ethers.getContractFactory("GenesisPass");

    const genesisPass = await GenesisPass.deploy(
      "http://uti",
      startTime,
      startTime + 86400
    );

    return { genesisPass, owner, otherAccount };
  }

  it("should allow mint", async function () {
    const { genesisPass, owner } = await loadFixture(deployFixture);

    await genesisPass.mintPass();

    expect(await genesisPass.balanceOf(owner.address, 1)).to.equal(1);
  });

  it("should fail when transferring", async function () {
    const { genesisPass, owner, otherAccount } = await loadFixture(
      deployFixture
    );
    await genesisPass.mintPass();

    expect(
      await genesisPass.safeTransferFrom(
        owner.address,
        otherAccount.address,
        1,
        1,
        "0x"
      )
    ).to.be.revertedWith("Soulbound: Transfer is not allowed");
  });

  it("Should allow owner to burn remaining supply after time ends", async function () {
    const { genesisPass, owner, otherAccount } = await loadFixture(
      deployFixture
    );
    await genesisPass.mintPass();

    await ethers.provider.send("evm_increaseTime", [172800]);
    await ethers.provider.send("evm_mine", []); // 挖个块确认时间

    expect(await genesisPass.MAX_SUPPLY()).to.equal(100);

    await genesisPass.connect(owner).burnRemainingPasses();

    expect(await genesisPass.MAX_SUPPLY()).to.equal(1);
  });
});
