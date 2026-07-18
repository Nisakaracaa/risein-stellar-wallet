import { useState } from "react";
import { requestAccess, getAddress } from "@stellar/freighter-api";
import * as StellarSdk from "@stellar/stellar-sdk";
import "./index.css";
import Wallet from "./components/Wallet";
import Balance from "./components/Balance";
import SendXLM from "./components/SendXLM";

function App() {
  const [wallet, setWallet] = useState("");
  const [balance, setBalance] = useState("");

  const connectWallet = async () => {
    try {
      await requestAccess();

      const result = await getAddress();

      if (!result.address) return;

      setWallet(result.address);

      const server = new StellarSdk.Horizon.Server(
        "https://horizon-testnet.stellar.org"
      );

      const account = await server.loadAccount(result.address);

      const xlmBalance = account.balances.find(
        (asset) => asset.asset_type === "native"
      );

      if (xlmBalance) {
        setBalance(xlmBalance.balance);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const disconnectWallet = () => {
    setWallet("");
    setBalance("");
  };

  return (
    <div className="container">
      <h1>⭐ Stellar Wallet</h1>

      {!wallet ? (
        <button onClick={connectWallet}>
          Connect Wallet
        </button>
      ) : (
        <>
          <Wallet wallet={wallet} />

          <Balance balance={balance} />

          <SendXLM wallet={wallet} />

          <br />
          <br />

          <button onClick={disconnectWallet}>
            Disconnect Wallet
          </button>
        </>
      )}
    </div>
  );
}

export default App;