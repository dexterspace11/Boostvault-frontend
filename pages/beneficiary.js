import { useState } from "react";
import { ethers } from "ethers";

import {
  VAULT_ADDRESS,
  vaultABI
} from "../lib/contracts";

export default function Beneficiary() {
  const [account, setAccount] = useState("");
  const [yieldAmount, setYieldAmount] = useState("0");
  const [isBeneficiary, setIsBeneficiary] = useState(false);
  const [loading, setLoading] = useState(false);
  const [donorsLoading, setDonorsLoading] = useState(false);

  const [vault, setVault] = useState(null);
  const [donors, setDonors] = useState([]);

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

      setVault(vaultContract);

      const beneficiaryAddr = await vaultContract.beneficiary();
      setIsBeneficiary(
        beneficiaryAddr.toLowerCase() === user.toLowerCase()
      );

      await loadYield(vaultContract);
      await loadDonors(vaultContract);

    } catch (err) {
      console.error(err);
      alert("Connection failed: " + (err.shortMessage || err.message));
    }
  }

  // -----------------------------
  // LOAD YIELD
  // -----------------------------
  async function loadYield(vaultContract) {
    try {
      const y = await vaultContract.availableYield();
      setYieldAmount(ethers.formatEther(y));
    } catch (err) {
      console.error("Yield error:", err);
    }
  }

  // -----------------------------
  // LOAD DONORS (MAINNET SAFE)
  // -----------------------------
  async function loadDonors(vaultContract) {
    if (!vaultContract) return;

    setDonorsLoading(true);

    try {
      const provider = vaultContract.runner.provider;
      const currentBlock = await provider.getBlockNumber();

      const fromBlock = Math.max(0, currentBlock - 300000);

      const eventSignature = ethers.id("Deposited(address,uint256)");

      const logs = await provider.getLogs({
        address: VAULT_ADDRESS,
        topics: [eventSignature],
        fromBlock,
        toBlock: currentBlock
      });

      const map = {};

      for (const log of logs) {
        try {
          const donor = ethers.getAddress(
            "0x" + log.topics[1].slice(26)
          );

          const decoded = ethers.AbiCoder.defaultAbiCoder().decode(
            ["uint256"],
            log.data
          );

          const amount = parseFloat(
            ethers.formatEther(decoded[0])
          );

          map[donor] = (map[donor] || 0) + amount;

        } catch (e) {
          console.warn("Decode error:", e);
        }
      }

      const formatted = Object.entries(map)
        .map(([address, total]) => ({
          address,
          total: Number(total.toFixed(6))
        }))
        .sort((a, b) => b.total - a.total);

      setDonors(formatted);

    } catch (err) {
      console.error("Donor load error:", err);
      setDonors([]);
    } finally {
      setDonorsLoading(false);
    }
  }

  // -----------------------------
  // HARVEST
  // -----------------------------
  async function harvest() {
    if (!vault) return;

    try {
      setLoading(true);

      const tx = await vault.harvest();
      await tx.wait();

      alert("Harvest successful!");

      await loadYield(vault);
      await loadDonors(vault);

    } catch (err) {
      console.error(err);
      alert("Harvest failed: " + (err.shortMessage || err.message));
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-4">

      <div className="w-full max-w-2xl p-8 border border-gray-800 rounded-2xl">

        <h1 className="text-3xl font-bold mb-6 text-center">
          HODL&SHARE Giving Harvest Dashboard
        </h1>

        <button
          onClick={connectWallet}
          className="w-full p-3 bg-purple-600 rounded mb-4"
        >
          {account ? "Wallet Connected" : "Connect Wallet"}
        </button>

        <p className="mb-4 text-sm break-all text-gray-400">
          Wallet: {account || "Not connected"}
        </p>

        <div className="p-4 border border-gray-700 rounded mb-4">
          <p>Available Yield: {yieldAmount} stETH</p>
        </div>

        {account && !isBeneficiary && (
          <p className="text-red-500 mb-4 text-center">
            ⚠ Not the beneficiary wallet
          </p>
        )}

        {isBeneficiary && (
          <p className="text-green-500 mb-4 text-center">
            ✔ Beneficiary wallet detected
          </p>
        )}

        <button
          onClick={harvest}
          disabled={!vault || loading || !isBeneficiary}
          className={`w-full p-3 rounded mb-4 ${
            isBeneficiary
              ? "bg-yellow-600 hover:bg-yellow-500"
              : "bg-gray-700"
          }`}
        >
          {loading ? "Harvesting..." : "Harvest Yield"}
        </button>

        {/* DONORS */}
        <div className="p-4 border border-gray-700 rounded">
          <div className="flex justify-between mb-3">
            <h2 className="font-bold">
              Donor Activity {donors.length > 0 && `(${donors.length})`}
            </h2>

            <button
              onClick={() => loadDonors(vault)}
              disabled={donorsLoading || !vault}
              className="text-sm px-3 py-1 bg-gray-800 rounded"
            >
              {donorsLoading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {donors.length === 0 ? (
            <p className="text-gray-400 text-center py-6">
              No donor data found
            </p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {donors.map((d, i) => (
                <div
                  key={i}
                  className="flex justify-between bg-gray-950 p-3 rounded"
                >
                  <span className="font-mono text-gray-300">
                    {d.address.slice(0, 6)}...{d.address.slice(-4)}
                  </span>

                  <span className="text-green-400">
                    {d.total.toFixed(4)} stETH
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}