import { useState } from "react";
import { StellarWalletsKit } from "./services/walletKit";
import * as StellarSdk from "@stellar/stellar-sdk";
import "./index.css";
import "./App.css";
import Wallet from "./components/Wallet";
import Balance from "./components/Balance";
import SendXLM from "./components/SendXLM";
import StationUpdateForm from "./components/StationUpdateForm";
function App() {
  const [wallet, setWallet] = useState("");
  const [balance, setBalance] = useState("");

 const connectWallet = async () => {
  try {
    const { address } = await StellarWalletsKit.authModal();

    if (!address) return;

    setWallet(address);

    const server = new StellarSdk.Horizon.Server(
      "https://horizon-testnet.stellar.org"
    );

    const account = await server.loadAccount(address);

    const xlmBalance = account.balances.find(
      (asset) => asset.asset_type === "native"
    );

    if (xlmBalance) {
      setBalance(xlmBalance.balance);
    }
  } catch (error) {
    console.error("Wallet connection error:", error);
  }
};
  const disconnectWallet = () => {
    setWallet("");
    setBalance("");
  };

 return (
    <div className="container">
      <h1>⚡ EV Charge Community</h1>

      {!wallet ? (
        <button onClick={connectWallet}>
          Connect Wallet
        </button>
      ) : (
        <>
          <Wallet wallet={wallet} />
          <Balance balance={balance} />
          <SendXLM wallet={wallet} />
          <button onClick={disconnectWallet}>
            Disconnect Wallet
          </button>
        </>
      )}

      <hr />

      <StationUpdateForm wallet={wallet} />
    </div>
  );
}

export default App;