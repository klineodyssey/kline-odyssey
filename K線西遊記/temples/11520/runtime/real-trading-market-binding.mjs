/* KGEN_META
VERSION: 1.1.0
REVISION: 2026-12-20.BSC56-REFERENCE-SETTLEMENT-BINDING
STATUS: CANDIDATE
LAST_UPDATED: 2026-12-20
UPDATED_BY: Natural1 / ChatGPT / Human-authorized local candidate
REVIEWED_BY: ChatGPT / scoped independent source and Node review / 2026-12-20; browser and mainnet acceptance not performed; no release approval
SOURCE_COMMIT: 48c1a35f43838a543f74aaf06128d9985cbada8b
BASE_FROM: 48c1a35f43838a543f74aaf06128d9985cbada8b
TASK_ID: K11520-PR524-BINDING-QUOTE-20261220
CHANGE_REASON: Separate preserved USDT reference identities from explicit USD settlement identities; metadata never enables execution.
ANCESTOR: K線西遊記/temples/11520/runtime/real-trading-market-binding.mjs
SOURCE_OF_TRUTH: LOCAL_CANDIDATE_NOT_DEPLOYED
PURPOSE: Fail-closed 11520 market metadata; no live deployment, quote or signing authority.
*/

// Top-level market/display remain the existing reference and save identifiers.
// A settlement identity describes units and routing; it is not deployment proof.
export const REAL_TRADING_MARKET_BINDINGS = Object.freeze({
  KX: Object.freeze({
    axis: 'KX',
    market: 'BTCUSDT',
    display: 'BTC/USDT',
    contractMarket: 0,
    chainId: 56,
    reference: Object.freeze({market: 'BTCUSDT', display: 'BTC/USDT', quoteCurrency: 'USDT', settlementAuthority: false}),
    settlement: Object.freeze({market: 'BTC_USD_INDEX', display: 'BTC/USD INDEX', quoteCurrency: 'USD', contractMarket: 0, chainId: 56}),
    feedSetStatus: 'PRODUCTION_FEED_PROVENANCE_REQUIRED'
  }),
  KY: Object.freeze({
    axis: 'KY',
    market: 'ETHUSDT',
    display: 'ETH/USDT',
    contractMarket: 1,
    chainId: 56,
    reference: Object.freeze({market: 'ETHUSDT', display: 'ETH/USDT', quoteCurrency: 'USDT', settlementAuthority: false}),
    settlement: Object.freeze({market: 'ETH_USD_INDEX', display: 'ETH/USD INDEX', quoteCurrency: 'USD', contractMarket: 1, chainId: 56}),
    feedSetStatus: 'PRODUCTION_FEED_PROVENANCE_REQUIRED'
  }),
  KZ: Object.freeze({
    axis: 'KZ',
    market: 'BNBUSDT',
    display: 'BNB/USDT',
    contractMarket: 2,
    chainId: 56,
    reference: Object.freeze({market: 'BNBUSDT', display: 'BNB/USDT', quoteCurrency: 'USDT', settlementAuthority: false}),
    settlement: Object.freeze({market: 'BNB_USD_INDEX', display: 'BNB/USD INDEX', quoteCurrency: 'USD', contractMarket: 2, chainId: 56}),
    feedSetStatus: 'PRODUCTION_FEED_PROVENANCE_REQUIRED'
  })
});

export const REAL_TRADING_STATUS = Object.freeze({
  mode: 'REAL_FUNDS_CANDIDATE_NOT_ACTIVE',
  orderSubmissionEnabled: false,
  depositEnabled: false,
  signerRequestEnabled: false,
  chainWriteEnabled: false,
  mainnetTransactionAuthorized: false
});

function normalizeAxis(axis) {
  const value = String(axis ?? '').trim().toUpperCase();
  if (!Object.hasOwn(REAL_TRADING_MARKET_BINDINGS, value)) throw new Error('REAL_TRADING_AXIS_NOT_SUPPORTED');
  return value;
}

function normalizeMarket(market) {
  return String(market ?? '').trim().toUpperCase().replace('/', '');
}

export function getRealTradingBinding(axis) {
  return REAL_TRADING_MARKET_BINDINGS[normalizeAxis(axis)];
}

export function assertRealTradingAxisMarket({ axis, market, chainId = 56 } = {}) {
  const binding = getRealTradingBinding(axis);
  if (normalizeMarket(market) !== binding.market) throw new Error('REAL_TRADING_AXIS_MARKET_MISMATCH');
  if (Number(chainId) !== binding.chainId) throw new Error('REAL_TRADING_CHAIN_MISMATCH');
  return binding;
}

export function assertRealTradingSettlementMarket({ axis, market, chainId = 56 } = {}) {
  const binding = getRealTradingBinding(axis);
  if (market !== binding.settlement.market) throw new Error('REAL_TRADING_SETTLEMENT_MARKET_MISMATCH');
  if (Number(chainId) !== binding.settlement.chainId) throw new Error('REAL_TRADING_CHAIN_MISMATCH');
  return binding;
}

function isNonzeroAddress(value) {
  return typeof value === 'string' && /^0x[0-9a-fA-F]{40}$/.test(value) && !/^0x0{40}$/i.test(value);
}

export function realTradingEligibility({
  axis,
  market,
  chainId = 56,
  feedProvenanceVerified = false,
  brainAddress = null,
  positionEngineAddress = null,
  humanMainnetAuthorization = false
} = {}) {
  const binding = assertRealTradingAxisMarket({ axis, market, chainId });
  const metadataBlockers = [];
  if (feedProvenanceVerified !== true) metadataBlockers.push('PRODUCTION_FEED_PROVENANCE_REQUIRED');
  const brainValid = isNonzeroAddress(brainAddress), engineValid = isNonzeroAddress(positionEngineAddress);
  if (!brainValid) metadataBlockers.push('BRAIN_DEPLOYED_ADDRESS_REQUIRED');
  if (!engineValid) metadataBlockers.push('POSITION_ENGINE_DEPLOYED_ADDRESS_REQUIRED');
  if (brainValid && engineValid && brainAddress.toLowerCase() === positionEngineAddress.toLowerCase()) {
    metadataBlockers.push('DEPLOYED_CONTRACT_ROLE_ADDRESS_COLLISION');
  }
  if (humanMainnetAuthorization !== true) metadataBlockers.push('HUMAN_MAINNET_EXECUTION_AUTHORIZATION_REQUIRED');
  // Caller metadata can describe a candidate; it cannot supply a reviewed live adapter.
  const metadataReady = metadataBlockers.length === 0;
  return Object.freeze({
    binding,
    metadataReady,
    metadataBlockers: Object.freeze(metadataBlockers),
    eligible: false,
    blockers: Object.freeze([...metadataBlockers, 'MAINNET_EXECUTION_MANIFEST_AND_ADAPTER_REQUIRED']),
    orderSubmissionEnabled: false,
    signerRequestEnabled: false
  });
}
