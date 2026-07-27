import { useEffect, useRef } from "react";
import { StellarWalletsKit } from "../services/walletKit";

function WalletConnectButton() {
  const buttonWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!buttonWrapperRef.current) {
      return;
    }

    StellarWalletsKit.createButton(buttonWrapperRef.current);
  }, []);

  return <div ref={buttonWrapperRef} />;
}

export default WalletConnectButton;