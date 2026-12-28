import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REAL_TRADING_MARKET_BINDINGS,
  REAL_TRADING_STATUS,
  getRealTradingBinding,
  assertRealTradingAxisMarket,
  assertRealTradingSettlementMarket,
  realTradingEligibility
} from '../K線西遊記/temples/11520/runtime/real-trading-market-binding.mjs';

const BRAIN = '0x1111111111111111111111111111111111111111';
const ENGINE = '0x2222222222222222222222222222222222222222';

test('real trading axes are fixed to BTC ETH BNB on BSC', () => {
  assert.equal(REAL_TRADING_MARKET_BINDINGS.KX.market, 'BTCUSDT');
  assert.equal(REAL_TRADING_MARKET_BINDINGS.KY.market, 'ETHUSDT');
  assert.equal(REAL_TRADING_MARKET_BINDINGS.KZ.market, 'BNBUSDT');
  assert.equal(REAL_TRADING_MARKET_BINDINGS.KX.contractMarket, 0);
  assert.equal(REAL_TRADING_MARKET_BINDINGS.KY.contractMarket, 1);
  assert.equal(REAL_TRADING_MARKET_BINDINGS.KZ.contractMarket, 2);
  assert.equal(REAL_TRADING_MARKET_BINDINGS.KX.chainId, 56);
});

test('axis/market mismatch fails closed', () => {
  assert.throws(() => assertRealTradingAxisMarket({ axis: 'KX', market: 'SOLUSDT', chainId: 56 }), /REAL_TRADING_AXIS_MARKET_MISMATCH/);
  assert.throws(() => assertRealTradingAxisMarket({ axis: 'KY', market: 'BTCUSDT', chainId: 56 }), /REAL_TRADING_AXIS_MARKET_MISMATCH/);
  assert.throws(() => assertRealTradingAxisMarket({ axis: 'KZ', market: 'BNBUSDT', chainId: 97 }), /REAL_TRADING_CHAIN_MISMATCH/);
  assert.throws(() => getRealTradingBinding('KA'), /REAL_TRADING_AXIS_NOT_SUPPORTED/);
});

test('reference identifiers and formal USD identities stay distinct on every axis', () => {
  for (const [axis, asset, contractMarket] of [['KX', 'BTC', 0], ['KY', 'ETH', 1], ['KZ', 'BNB', 2]]) {
    const binding = getRealTradingBinding(axis);
    assert.equal(binding.market, `${asset}USDT`);
    assert.equal(binding.display, `${asset}/USDT`);
    assert.deepEqual(binding.reference, {
      market: `${asset}USDT`, display: `${asset}/USDT`, quoteCurrency: 'USDT', settlementAuthority: false
    });
    assert.deepEqual(binding.settlement, {
      market: `${asset}_USD_INDEX`, display: `${asset}/USD INDEX`, quoteCurrency: 'USD', contractMarket, chainId: 56
    });
    assert.equal(assertRealTradingAxisMarket({axis, market: `${asset}/USDT`}), binding);
    assert.equal(assertRealTradingSettlementMarket({axis, market: `${asset}_USD_INDEX`}), binding);
    assert.equal(Object.isFrozen(binding), true);
    assert.throws(() => { binding.reference.quoteCurrency = 'USD'; }, TypeError);
    assert.throws(() => { binding.reference.settlementAuthority = true; }, TypeError);
    assert.throws(() => { binding.settlement.contractMarket = 99; }, TypeError);
  }
});

test('formal settlement accepts only the exact reviewed ID and matching chain and axis', () => {
  for (const market of ['BTCUSDT', 'BTC/USDT', 'BTC/USD', 'BTC/USD INDEX', 'btc_usd_index', ' BTC_USD_INDEX ', null, {toString: () => 'BTC_USD_INDEX'}]) {
    assert.throws(() => assertRealTradingSettlementMarket({axis: 'KX', market}), /REAL_TRADING_SETTLEMENT_MARKET_MISMATCH/);
  }
  assert.throws(() => assertRealTradingSettlementMarket({axis: 'KY', market: 'BTC_USD_INDEX'}), /REAL_TRADING_SETTLEMENT_MARKET_MISMATCH/);
  assert.throws(() => assertRealTradingSettlementMarket({axis: 'KX', market: 'BTC_USD_INDEX', chainId: 97}), /REAL_TRADING_CHAIN_MISMATCH/);
  assert.throws(() => assertRealTradingSettlementMarket({axis: 'KA', market: 'BTC_USD_INDEX'}), /REAL_TRADING_AXIS_NOT_SUPPORTED/);
  assert.throws(() => assertRealTradingAxisMarket({axis: 'KX', market: 'BTC_USD_INDEX'}), /REAL_TRADING_AXIS_MARKET_MISMATCH/);
});

test('real funds remain disabled while any protected gate is missing', () => {
  const state = realTradingEligibility({ axis: 'KX', market: 'BTC/USDT', chainId: 56 });
  assert.equal(state.metadataReady, false);
  assert.equal(state.eligible, false);
  assert.equal(state.orderSubmissionEnabled, false);
  assert.equal(state.signerRequestEnabled, false);
  assert.ok(state.blockers.includes('PRODUCTION_FEED_PROVENANCE_REQUIRED'));
  assert.ok(state.blockers.includes('BRAIN_DEPLOYED_ADDRESS_REQUIRED'));
  assert.ok(state.blockers.includes('POSITION_ENGINE_DEPLOYED_ADDRESS_REQUIRED'));
  assert.ok(state.blockers.includes('HUMAN_MAINNET_EXECUTION_AUTHORIZATION_REQUIRED'));
  assert.ok(state.blockers.includes('MAINNET_EXECUTION_MANIFEST_AND_ADAPTER_REQUIRED'));
  assert.equal(REAL_TRADING_STATUS.mainnetTransactionAuthorized, false);
});

test('complete caller metadata remains unsigned and cannot enable a mainnet execution path', () => {
  const state = realTradingEligibility({
    axis: 'KX', market: 'BTCUSDT', chainId: 56,
    feedProvenanceVerified: true,
    brainAddress: BRAIN,
    positionEngineAddress: ENGINE,
    humanMainnetAuthorization: true
  });
  assert.equal(state.metadataReady, true);
  assert.deepEqual(state.metadataBlockers, []);
  assert.equal(state.eligible, false);
  assert.equal(state.orderSubmissionEnabled, false);
  assert.equal(state.signerRequestEnabled, false);
  assert.deepEqual(state.blockers, ['MAINNET_EXECUTION_MANIFEST_AND_ADAPTER_REQUIRED']);
  assert.throws(() => { state.metadataBlockers.push('override'); }, TypeError);
  assert.throws(() => { state.blockers.length = 0; }, TypeError);
  assert.throws(() => realTradingEligibility({
    axis: 'KX', market: 'ETHUSDT', chainId: 56,
    feedProvenanceVerified: true,
    brainAddress: BRAIN,
    positionEngineAddress: ENGINE,
    humanMainnetAuthorization: true
  }), /REAL_TRADING_AXIS_MARKET_MISMATCH/);
});

test('truthy metadata flags are not verified provenance or Human authorization', () => {
  const candidate = {axis: 'KX', market: 'BTCUSDT', chainId: 56, feedProvenanceVerified: true,
    brainAddress: BRAIN, positionEngineAddress: ENGINE, humanMainnetAuthorization: true};
  for (const value of [1, 'true', 'false', {}, new Boolean(true)]) {
    const feed = realTradingEligibility({...candidate, feedProvenanceVerified: value});
    assert.equal(feed.metadataReady, false);
    assert.ok(feed.metadataBlockers.includes('PRODUCTION_FEED_PROVENANCE_REQUIRED'));
    const human = realTradingEligibility({...candidate, humanMainnetAuthorization: value});
    assert.equal(human.metadataReady, false);
    assert.ok(human.metadataBlockers.includes('HUMAN_MAINNET_EXECUTION_AUTHORIZATION_REQUIRED'));
    for (const state of [feed, human]) {
      assert.equal(state.eligible, false);
      assert.equal(state.orderSubmissionEnabled, false);
      assert.equal(state.signerRequestEnabled, false);
    }
  }
});

test('zero, invalid and colliding contract addresses cannot pass metadata checks', () => {
  const candidate = {axis: 'KX', market: 'BTCUSDT', chainId: 56, feedProvenanceVerified: true,
    brainAddress: BRAIN, positionEngineAddress: ENGINE, humanMainnetAuthorization: true};
  for (const value of ['0x' + '0'.repeat(40), '0x1234', null, 1, {toString: () => BRAIN}]) {
    const brain = realTradingEligibility({...candidate, brainAddress: value});
    assert.equal(brain.metadataReady, false);
    assert.ok(brain.metadataBlockers.includes('BRAIN_DEPLOYED_ADDRESS_REQUIRED'));
    const engine = realTradingEligibility({...candidate, positionEngineAddress: value});
    assert.equal(engine.metadataReady, false);
    assert.ok(engine.metadataBlockers.includes('POSITION_ENGINE_DEPLOYED_ADDRESS_REQUIRED'));
  }
  const mixed = '0x' + 'aB'.repeat(20);
  const same = realTradingEligibility({...candidate, brainAddress: mixed, positionEngineAddress: mixed.toLowerCase()});
  assert.equal(same.metadataReady, false);
  assert.ok(same.metadataBlockers.includes('DEPLOYED_CONTRACT_ROLE_ADDRESS_COLLISION'));
});
