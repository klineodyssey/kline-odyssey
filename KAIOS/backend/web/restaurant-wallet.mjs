// The caller opens this operation from the holder's explicit confirmation button.
const token = "0xd4e67b3a69e41524c424150e6b6e921b01d036db";
const address = /^0x[0-9a-f]{40}$/i;
export async function payRestaurantIntent({
  provider,
  status,
  onWalletResult,
}) {
  const intent = status?.intent;
  if (
    !provider?.request ||
    !status?.configured ||
    status.mode !== "BSC56" ||
    status.preview !== false ||
    Number(status.chainId) !== 56 ||
    status.token?.toLowerCase() !== token ||
    !intent?.itemId ||
    intent.stockState !== "HELD" ||
    !/^[1-9]\d{0,77}$/.test(String(intent.kufoAmountAtomic)) ||
    !intent.transaction
  )
    throw new Error("RESTAURANT_NOT_READY");
  const payer = String(status.viewerWallet).toLowerCase();
  const recipient = String(intent.recipient).toLowerCase();
  const amount = String(intent.mealPriceAtomic);
  if (
    !address.test(payer) ||
    !address.test(recipient) ||
    /^0x0{40}$/.test(recipient) ||
    payer === recipient ||
    recipient === token ||
    !/^[1-9]\d{0,77}$/.test(amount)
  )
    throw new Error("INVALID_RESTAURANT_QUOTE");
  const value = BigInt(amount).toString(16);
  if (value.length > 64) throw new Error("INVALID_RESTAURANT_QUOTE");
  const data =
    "0xa9059cbb" +
    recipient.slice(2).padStart(64, "0") +
    value.padStart(64, "0");
  const tx = intent.transaction;
  if (
    intent.hash ||
    intent.payer?.toLowerCase() !== payer ||
    tx.from?.toLowerCase() !== payer ||
    tx.to?.toLowerCase() !== token ||
    BigInt(tx.chainId) !== 56n ||
    BigInt(tx.value) !== 0n ||
    tx.data?.toLowerCase() !== data ||
    BigInt(tx.nonce) !== BigInt(intent.nonce)
  )
    throw new Error("PAYMENT_INTENT_MISMATCH");
  const [chain, accounts, nextNonce] = await Promise.all([
    provider.request({ method: "eth_chainId" }),
    provider.request({ method: "eth_accounts" }),
    provider.request({
      method: "eth_getTransactionCount",
      params: [payer, "pending"],
    }),
  ]);
  if (BigInt(chain) !== 56n || accounts[0]?.toLowerCase() !== payer)
    throw new Error("WALLET_OR_NETWORK_CHANGED");
  if (BigInt(nextNonce) !== BigInt(intent.nonce))
    throw new Error("CHECK_ORIGINAL_PAYMENT");
  // Pass only the reviewed ERC-20 transfer. No approval or arbitrary server-supplied calldata.
  const hash = await provider.request({
    method: "eth_sendTransaction",
    params: [
      {
        from: payer,
        to: token,
        value: "0x0",
        data,
        chainId: "0x38",
        nonce: "0x" + BigInt(intent.nonce).toString(16),
      },
    ],
  });
  if (!/^0x[0-9a-f]{64}$/i.test(hash))
    throw new Error("CHECK_ORIGINAL_PAYMENT");
  return onWalletResult(hash);
}
