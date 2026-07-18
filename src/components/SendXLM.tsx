import { useState } from "react";
import * as StellarSdk from "@stellar/stellar-sdk";
import {
  signTransaction,
  getNetwork,
} from "@stellar/freighter-api";
type SendXLMProps = {

  wallet: string;

};
function SendXLM({ wallet }: SendXLMProps) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");

 const handleSend = async () => {
  try {
    if (!recipient || !amount) {
      alert("Please enter recipient and amount.");
      return;
    }

    const server = new StellarSdk.Horizon.Server(
      "https://horizon-testnet.stellar.org"
    );

    const sourceAccount = await server.loadAccount(wallet);

    const transaction = new StellarSdk.TransactionBuilder(sourceAccount, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: StellarSdk.Networks.TESTNET,
    })
      .addOperation(
        StellarSdk.Operation.payment({
          destination: recipient,
          asset: StellarSdk.Asset.native(),
          amount: amount,
        })
      )
      .setTimeout(30)
      .build();

   const network = await getNetwork();

if (network.error) {
  throw new Error(network.error);
}

console.log("Freighter network:", network);

const signed = await signTransaction(transaction.toXDR(), {
  networkPassphrase: network.networkPassphrase,
  address: wallet,
});

if (signed.error) {
  throw new Error(signed.error);
}

const signedTransaction = StellarSdk.TransactionBuilder.fromXDR(
  signed.signedTxXdr,
  StellarSdk.Networks.TESTNET
);

const result = await server.submitTransaction(signedTransaction);

console.log(result);

alert("✅ Transaction Successful!");
setRecipient("");
setAmount("");

window.location.reload();

  } catch (err) {
  console.error(err);

  if (err instanceof Error) {
    alert(err.message);
  } else {
    alert("Unknown error");
  }
}
};

  return (
    <>
      <p>
        <strong>Recipient Address</strong>
      </p>

      <input
        type="text"
        placeholder="G..."
        value={recipient}
        onChange={(e) => setRecipient(e.target.value)}
      />

      <p>
        <strong>Amount (XLM)</strong>
      </p>

      <input
        type="number"
        placeholder="1"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <br />
      <br />

      <button onClick={handleSend}>
        Send XLM
      </button>
    </>
  );
}

export default SendXLM;