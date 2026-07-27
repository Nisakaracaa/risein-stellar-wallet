import { useState } from "react";
import { addStation, ContractError } from "../services/contractService";

type StationUpdateFormProps = {
  wallet: string;
};

type TxState = "idle" | "pending" | "success" | "error";

function StationUpdateForm({ wallet }: StationUpdateFormProps) {
  const [stationName, setStationName] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("available");
  const [comment, setComment] = useState("");
  const [txState, setTxState] = useState<TxState>("idle");
  const [txHash, setTxHash] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTxState("pending");
    setErrorMsg("");

    try {
      const hash = await addStation(wallet, stationName, Number(price), status);
      setTxHash(hash);
      setTxState("success");
    } catch (err) {
      const message = err instanceof ContractError ? err.message : "Beklenmeyen bir hata oluştu.";
      setErrorMsg(message);
      setTxState("error");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Submit Station Update</h2>

      <label htmlFor="stationName">Station Name</label>
      <input
        id="stationName"
        type="text"
        placeholder="Example: Aachen Central Station"
        value={stationName}
        onChange={(event) => setStationName(event.target.value)}
        required
      />

      <label htmlFor="price">Price per kWh</label>
      <input
        id="price"
        type="number"
        min="0"
        step="0.01"
        placeholder="0.49"
        value={price}
        onChange={(event) => setPrice(event.target.value)}
        required
      />

      <label htmlFor="status">Station Status</label>
      <select id="status" value={status} onChange={(event) => setStatus(event.target.value)}>
        <option value="available">Available</option>
        <option value="occupied">Occupied</option>
        <option value="out-of-service">Out of Service</option>
      </select>

      <label htmlFor="comment">Comment</label>
      <textarea
        id="comment"
        placeholder="Add useful information about the station"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />

      <button type="submit" disabled={txState === "pending"}>
        {txState === "pending" ? "Gönderiliyor..." : "Submit Update"}
      </button>

      {txState === "pending" && <p>⏳ İşlem onay bekliyor...</p>}
      {txState === "success" && (
        <p>
          ✅ Başarılı! Tx:{" "}
          <a href={`https://stellar.expert/explorer/testnet/tx/${txHash}`} target="_blank" rel="noreferrer">
            {txHash.slice(0, 10)}...
          </a>
        </p>
      )}
      {txState === "error" && <p>❌ {errorMsg}</p>}
    </form>
  );
}

export default StationUpdateForm;