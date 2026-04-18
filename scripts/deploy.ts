import { network } from "hardhat";

const { ethers, networkName } = await network.getOrCreate();

console.log(`Deploying SantooshToken to ${networkName}...`);
console.log("---");

const token = await ethers.deployContract("SantooshToken");

console.log("Waiting for deployment transaction to confirm...");
await token.waitForDeployment();

const tokenAddress = await token.getAddress();
const [deployer] = await ethers.getSigners();
const name = await token.name();
const symbol = await token.symbol();
const totalSupply = await token.totalSupply();
const decimals = await token.decimals();
const formattedSupply = Number(totalSupply / 10n ** BigInt(decimals));

console.log("---");
console.log(`${name} (${symbol}) deployed successfully!`);
console.log(`Contract address: ${tokenAddress}`);
console.log(`Total supply: ${formattedSupply.toLocaleString()} ${symbol}`);
console.log(`Deployed by: ${deployer.address}`);
console.log(`Network: ${networkName}`);
console.log("---");
console.log(`View on Etherscan: https://sepolia.etherscan.io/address/${tokenAddress}`);
console.log(`Add to MetaMask: Use token address ${tokenAddress}`);