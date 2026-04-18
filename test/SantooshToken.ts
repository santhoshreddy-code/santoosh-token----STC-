import { expect } from "chai";
import hre from "hardhat";

const { ethers, networkHelpers } = await hre.network.create();

describe("SantooshToken", function () {

  async function deployToken() {
    const [owner] = await ethers.getSigners();
    const token = await ethers.deployContract("SantooshToken");
    return { token, owner };
  }

  describe("Deployment", function () {

    it("should have the correct name", async function () {
      const { token } = await networkHelpers.loadFixture(deployToken);
      expect(await token.name()).to.equal("SantooshCoin");
    });

    it("should have the correct symbol", async function () {
      const { token } = await networkHelpers.loadFixture(deployToken);
      expect(await token.symbol()).to.equal("STC");
    });

    it("should have 18 decimals", async function () {
      const { token } = await networkHelpers.loadFixture(deployToken);
      expect(await token.decimals()).to.equal(18n);
    });

    it("should mint 1,000,000 tokens to the deployer", async function () {
      const { token, owner } = await networkHelpers.loadFixture(deployToken);
      const expectedSupply = 1000000n * 10n ** 18n;
      expect(await token.totalSupply()).to.equal(expectedSupply);
      expect(await token.balanceOf(owner.address)).to.equal(expectedSupply);
    });

  });

  describe("Transfers", function () {

    it("should transfer tokens between accounts", async function () {
      const { token, owner } = await networkHelpers.loadFixture(deployToken);

      const recipient = "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
      const amount = 500n * 10n ** 18n;

      await token.transfer(recipient, amount);

      expect(await token.balanceOf(recipient)).to.equal(amount);

      const expectedOwnerBalance = (1000000n * 10n ** 18n) - amount;
      expect(await token.balanceOf(owner.address)).to.equal(expectedOwnerBalance);
    });

    it("should fail if sender has insufficient balance", async function () {
      const { token } = await networkHelpers.loadFixture(deployToken);

      const poorAddress = "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
      await networkHelpers.impersonateAccount(poorAddress);
      await networkHelpers.setBalance(poorAddress, ethers.parseEther("1.0"));
      const poorSigner = await ethers.getSigner(poorAddress);

      await expect(
        token.connect(poorSigner).transfer(
          "0xcccccccccccccccccccccccccccccccccccccccc",
          1n
        )
      ).to.be.reverted;
    });

  });

  describe("Allowances", function () {

    it("should approve and allow transferFrom", async function () {
      const { token, owner } = await networkHelpers.loadFixture(deployToken);

      const spender = "0xdddddddddddddddddddddddddddddddddddddd";
      const amount = 100n * 10n ** 18n;

      await token.approve(spender, amount);
      expect(await token.allowance(owner.address, spender)).to.equal(amount);

      await networkHelpers.impersonateAccount(spender);
      await networkHelpers.setBalance(spender, ethers.parseEther("1.0"));
      const spenderSigner = await ethers.getSigner(spender);

      const recipient = "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";
      await token.connect(spenderSigner).transferFrom(owner.address, recipient, amount);

      expect(await token.balanceOf(recipient)).to.equal(amount);
    });

  });

});