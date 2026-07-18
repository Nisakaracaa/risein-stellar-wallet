type BalanceProps = {
  balance: string;
};

function Balance({ balance }: BalanceProps) {
  return (
    <>
      <p>
        <strong>Balance</strong>
      </p>

      <p>{balance} XLM</p>
    </>
  );
}

export default Balance;