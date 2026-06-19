import { useState } from "react";
import { ethers } from "ethers";

import {
  VAULT_ADDRESS,
  STETH_ADDRESS,
  vaultABI,
  stethABI
} from "../lib/contracts";

export default function Home() {
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");

  const [stethBalance, setStethBalance] = useState("0");
  const [principal, setPrincipal] = useState("0");
  const [yieldAmount, setYieldAmount] = useState("0");

  const [vault, setVault] = useState(null);
  const [steth, setSteth] = useState(null);

  const [loading, setLoading] = useState(false);

  // -----------------------------
  // CONNECT WALLET
  // -----------------------------
  async function connectWallet() {
    try {
      if (!window.ethereum) {
        alert("MetaMask not found");
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);

      await provider.send("eth_requestAccounts", []);

      const signer = await provider.getSigner();
      const user = await signer.getAddress();

      setAccount(user);

      const vaultContract = new ethers.Contract(
        VAULT_ADDRESS,
        vaultABI,
        signer
      );

      const stethContract = new ethers.Contract(
        STETH_ADDRESS,
        stethABI,
        signer
      );

      setVault(vaultContract);
      setSteth(stethContract);

      await loadData(user, vaultContract, stethContract);
    } catch (err) {
      console.error(err);
      alert("Connection failed");
    }
  }

  // -----------------------------
  // LOAD DATA FROM CHAIN
  // -----------------------------
  async function loadData(user, vaultContract, stethContract) {
    try {
      const [bal, pr, yld] = await Promise.all([
        stethContract.balanceOf(user),
        vaultContract.principalOf(user),
        vaultContract.availableYield()
      ]);

      setStethBalance(ethers.formatEther(bal));
      setPrincipal(ethers.formatEther(pr));
      setYieldAmount(ethers.formatEther(yld));
    } catch (err) {
      console.error("Load error:", err);
    }
  }

  // -----------------------------
  // APPROVE
  // -----------------------------
  async function approve() {
    try {
      if (!steth || !amount) return;

      setLoading(true);

      const tx = await steth.approve(
        VAULT_ADDRESS,
        ethers.parseEther(amount)
      );

      await tx.wait();

      alert("Approved");

      await loadData(account, vault, steth);
    } catch (err) {
      console.error(err);
      alert("Approve failed");
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------
  // DEPOSIT
  // -----------------------------
  async function deposit() {
    try {
      if (!vault || !amount) return;

      setLoading(true);

      const tx = await vault.deposit(
        ethers.parseEther(amount)
      );

      await tx.wait();

      alert("Deposit successful");

      await loadData(account, vault, steth);
    } catch (err) {
      console.error(err);
      alert("Deposit failed");
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------
  // WITHDRAW
  // -----------------------------
  async function withdraw() {
    try {
      if (!vault || !amount) return;

      setLoading(true);

      const tx = await vault.withdraw(
        ethers.parseEther(amount)
      );

      await tx.wait();

      alert("Withdraw successful");

      await loadData(account, vault, steth);
    } catch (err) {
      console.error(err);
      alert("Withdraw failed");
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="w-full max-w-xl p-8 border border-gray-800 rounded-2xl">

        <h1 className="text-4xl font-bold mb-6">BoostVault</h1>

        <button
          onClick={connectWallet}
          className="w-full p-3 bg-purple-600 rounded mb-4"
        >
          {account ? "Wallet Connected" : "Connect Wallet"}
        </button>

        <p>Wallet: {account || "Not connected"}</p>
        <p>stETH Balance: {stethBalance}</p>
        <p>Your Principal: {principal}</p>
        <p>Vault Yield: {yieldAmount}</p>

        <input
          className="w-full p-3 mt-4 bg-gray-900 border border-gray-700 rounded"
          placeholder="Enter amount (stETH)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <div className="grid grid-cols-3 gap-3 mt-4">

          <button
            onClick={approve}
            disabled={loading}
            className="p-3 bg-blue-600 rounded disabled:opacity-50"
          >
            Approve
          </button>

          <button
            onClick={deposit}
            disabled={loading}
            className="p-3 bg-green-600 rounded disabled:opacity-50"
          >
            Deposit
          </button>

          <button
            onClick={withdraw}
            disabled={loading}
            className="p-3 bg-red-600 rounded disabled:opacity-50"
          >
            Withdraw
          </button>

        </div>

      </div>
    </main>
  );
}