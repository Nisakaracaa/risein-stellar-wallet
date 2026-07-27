import {
  Contract,
  TransactionBuilder,
  Networks,
  BASE_FEE,
  rpc,
  nativeToScVal,
  Address as StellarAddress,
} from "@stellar/stellar-sdk";
import { StellarWalletsKit } from "./walletKit";

const CONTRACT_ID = "CDNN7FHT4AJJOMYBL7SJIIOZ7DM7ESLBTINQ4WCOM5DLREZFS7ZIMRJ6";
const server = new rpc.Server("https://soroban-testnet.stellar.org");

export type ContractErrorType =
  | "WALLET_NOT_FOUND"
  | "REJECTED"
  | "INSUFFICIENT_BALANCE"
  | "UNKNOWN";

export class ContractError extends Error {
  type: ContractErrorType;
  constructor(type: ContractErrorType, message: string) {
    super(message);
    this.type = type;
  }
}

export async function addStation(
  walletAddress: string,
  name: string,
  price: number,
  status: string
): Promise<string> {
  if (!walletAddress) {
    throw new ContractError("WALLET_NOT_FOUND", "Önce cüzdanınızı bağlayın.");
  }

  const contract = new Contract(CONTRACT_ID);
  const account = await server.getAccount(walletAddress);
  const priceScaled = Math.round(price * 100);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      contract.call(
        "add_station",
        StellarAddress.fromString(walletAddress).toScVal(),
        nativeToScVal(name, { type: "string" }),
        nativeToScVal(priceScaled, { type: "i128" }),
        nativeToScVal(status, { type: "symbol" })
      )
    )
    .setTimeout(30)
    .build();

  const prepared = await server.prepareTransaction(tx);

  let signedTxXdr: string;
  try {
    const result = await StellarWalletsKit.signTransaction(prepared.toXDR(), {
      networkPassphrase: Networks.TESTNET,
      address: walletAddress,
    });
    signedTxXdr = result.signedTxXdr;
  } catch (err) {
    const msg = (err as Error)?.message?.toLowerCase() ?? "";
    if (msg.includes("reject") || msg.includes("declin") || msg.includes("cancel")) {
      throw new ContractError("REJECTED", "İşlem cüzdanda reddedildi.");
    }
    throw new ContractError("UNKNOWN", "İmzalama sırasında bir hata oluştu.");
  }

  const signedTx = TransactionBuilder.fromXDR(signedTxXdr, Networks.TESTNET);

  let sendResponse;
  try {
    sendResponse = await server.sendTransaction(signedTx);
  } catch (err) {
    const msg = (err as Error)?.message?.toLowerCase() ?? "";
    if (msg.includes("insufficient") || msg.includes("underfunded") || msg.includes("balance")) {
      throw new ContractError(
        "INSUFFICIENT_BALANCE",
        "Testnet XLM bakiyeniz yetersiz. Friendbot'tan XLM alın."
      );
    }
    throw new ContractError("UNKNOWN", "İşlem gönderilirken hata oluştu.");
  }

  if (sendResponse.status === "ERROR") {
    throw new ContractError("INSUFFICIENT_BALANCE", "İşlem reddedildi, bakiyenizi kontrol edin.");
  }

  let result = await server.getTransaction(sendResponse.hash);
  while (result.status === "NOT_FOUND") {
    await new Promise((r) => setTimeout(r, 1500));
    result = await server.getTransaction(sendResponse.hash);
  }

  if (result.status !== "SUCCESS") {
    throw new ContractError("UNKNOWN", "İşlem zincirde başarısız oldu.");
  }

  return sendResponse.hash;
}