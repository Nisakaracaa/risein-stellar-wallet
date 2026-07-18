type WalletProps = {
  wallet: string;
};

function Wallet({ wallet }: WalletProps) {
  return (
    <>
      <p>
        <strong>Wallet Address</strong>
      </p>

      <p>{wallet}</p>
    </>
  );
}

export default Wallet;