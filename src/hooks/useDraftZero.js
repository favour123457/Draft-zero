import { useCallback, useEffect, useState } from 'react';
import { createClient } from 'genlayer-js';
import { CONTRACT_ADDRESS, CONTRACT_METHODS, EMPTY_RESULT, STUDIONET_CHAIN } from '@/config/genlayer';
import { useWallet } from '@/contexts/WalletContext';
import { normalizeGallery, normalizeResult, parseJson } from '@/lib/json';

export function useDraftZero() {
  const { account, provider, walletType } = useWallet();
  const [client, setClient] = useState(null);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(EMPTY_RESULT);
  const [debug, setDebug] = useState({ error: 'no debug', eq: '', raw: '' });
  const [gallery, setGallery] = useState([]);
  const [config, setConfig] = useState({ owner: '', engine_name: 'DraftZero' });

  useEffect(() => {
    if (!account) {
      setClient(null);
      setInitialized(false);
      return;
    }

    try {
      const nextClient = walletType === 'metamask'
        ? createClient({ chain: STUDIONET_CHAIN, account: account.address, provider })
        : createClient({ chain: STUDIONET_CHAIN, account });
      setClient(nextClient);
      setInitialized(true);
      setError('');
    } catch (err) {
      setClient(null);
      setInitialized(false);
      setError(err?.message || 'Failed to initialize GenLayer client.');
    }
  }, [account, provider, walletType]);

  const requireReady = useCallback(() => {
    if (!client || !initialized) {
      throw new Error('GenLayer client is still initializing.');
    }
    if (!CONTRACT_ADDRESS) {
      throw new Error('Deploy DraftZero and set VITE_CONTRACT_ADDRESS first.');
    }
  }, [client, initialized]);

  const readLast = useCallback(async () => {
    if (!client || !initialized || !CONTRACT_ADDRESS || !account?.address) return EMPTY_RESULT;
    try {
      const raw = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: CONTRACT_METHODS.GET_LAST_RESULT,
        args: [account.address],
        chain: STUDIONET_CHAIN,
      });
      const nextResult = normalizeResult(raw, EMPTY_RESULT);
      setResult(nextResult);
      return nextResult;
    } catch (err) {
      console.error('Failed to read last result:', err);
      return EMPTY_RESULT;
    }
  }, [account?.address, client, initialized]);

  const readDebug = useCallback(async () => {
    if (!client || !initialized || !CONTRACT_ADDRESS || !account?.address) return debug;
    try {
      const raw = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: CONTRACT_METHODS.GET_LAST_DEBUG,
        args: [account.address],
        chain: STUDIONET_CHAIN,
      });
      const nextDebug = parseJson(raw, { error: 'no debug', eq: '', raw: '' });
      setDebug(nextDebug);
      return nextDebug;
    } catch (err) {
      console.error('Failed to read debug info:', err);
      return debug;
    }
  }, [account?.address, client, debug, initialized]);

  const readConfig = useCallback(async () => {
    if (!client || !initialized || !CONTRACT_ADDRESS) return config;
    try {
      const raw = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: CONTRACT_METHODS.GET_CONFIG,
        args: [],
        chain: STUDIONET_CHAIN,
      });
      const nextConfig = parseJson(raw, config);
      setConfig(nextConfig);
      return nextConfig;
    } catch (err) {
      console.error('Failed to read contract config:', err);
      return config;
    }
  }, [client, config, initialized]);

  const refreshGallery = useCallback(async (limit = 20) => {
    if (!client || !initialized || !CONTRACT_ADDRESS) {
      setGallery([]);
      return [];
    }
    try {
      const raw = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: CONTRACT_METHODS.GET_GALLERY,
        args: [limit],
        chain: STUDIONET_CHAIN,
      });
      const nextGallery = normalizeGallery(raw);
      setGallery(nextGallery);
      return nextGallery;
    } catch (err) {
      console.error('Failed to refresh gallery:', err);
      setGallery([]);
      return [];
    }
  }, [client, initialized]);

  const generate = useCallback(async ({ mode, topic, audience, tone, constraints, seed }) => {
    if (!client || !initialized) {
      setError('System initializing. Please wait.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      requireReady();
      const hash = await client.writeContract({
        address: CONTRACT_ADDRESS,
        functionName: CONTRACT_METHODS.GENERATE_CONTENT,
        args: [
          String(mode || ''),
          String(topic || ''),
          String(audience || ''),
          String(tone || ''),
          String(constraints || ''),
          String(seed || '0')
        ],
        value: 0n,
        chain: STUDIONET_CHAIN,
      });
      
      // Wait for ACCEPTED (consensus reached) instead of FINALIZED (block deep in chain)
      await client.waitForTransactionReceipt({
        hash,
        status: 'ACCEPTED',
        retries: 50,
        interval: 3000,
      });

      // Give the RPC a moment to index the new state
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await readDebug();
      return await readLast();
    } catch (err) {
      console.error('Logic Execution Error:', err);
      const message = err?.message || 'Logic execution failed.';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, [client, initialized, readDebug, readLast, requireReady]);

  const saveLastToGallery = useCallback(async () => {
    setSaving(true);
    setError('');
    try {
      requireReady();
      const hash = await client.writeContract({
        address: CONTRACT_ADDRESS,
        functionName: CONTRACT_METHODS.SAVE_LAST_TO_GALLERY,
        args: [],
        value: 0n,
        chain: STUDIONET_CHAIN,
      });
      await client.waitForTransactionReceipt({
        hash,
        status: 'ACCEPTED',
        retries: 40,
        interval: 3000,
      });
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await refreshGallery();
      await readDebug();
    } catch (err) {
      const message = err?.message || 'Archival failed.';
      setError(message);
      throw new Error(message);
    } finally {
      setSaving(false);
    }
  }, [client, readDebug, refreshGallery, requireReady]);

  const updateEngineName = useCallback(async (newName) => {
    setLoading(true);
    setError('');
    try {
      requireReady();
      const hash = await client.writeContract({
        address: CONTRACT_ADDRESS,
        functionName: CONTRACT_METHODS.SET_ENGINE_NAME,
        args: [String(newName || '')],
        value: 0n,
        chain: STUDIONET_CHAIN,
      });
      await client.waitForTransactionReceipt({
        hash,
        status: 'ACCEPTED',
        retries: 40,
        interval: 3000,
      });
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await readConfig();
    } catch (err) {
      const message = err?.message || 'Sync failed.';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, [client, readConfig, requireReady]);

  return {
    initialized,
    loading,
    saving,
    error,
    result,
    debug,
    gallery,
    config,
    generate,
    saveLastToGallery,
    readLast,
    readDebug,
    readConfig,
    refreshGallery,
    updateEngineName,
  };
}
