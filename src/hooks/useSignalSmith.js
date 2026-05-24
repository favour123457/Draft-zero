import { useCallback, useEffect, useState } from 'react';
import { createClient } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';
import { CONTRACT_ADDRESS, CONTRACT_METHODS, EMPTY_RESULT } from '@/config/genlayer';
import { useWallet } from '@/contexts/WalletContext';
import { normalizeGallery, normalizeResult, parseJson } from '@/lib/json';

export function useSignalSmith() {
  const { account, provider, walletType } = useWallet();
  const [client, setClient] = useState(null);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(EMPTY_RESULT);
  const [debug, setDebug] = useState({ error: 'no debug', eq: '', raw: '' });
  const [gallery, setGallery] = useState([]);

  useEffect(() => {
    if (!account) {
      setClient(null);
      setInitialized(false);
      return;
    }

    try {
      const nextClient = walletType === 'metamask'
        ? createClient({ chain: studionet, account: account.address, provider })
        : createClient({ chain: studionet, account });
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
      throw new Error('Deploy SignalSmith and set VITE_CONTRACT_ADDRESS first.');
    }
  }, [client, initialized]);

  const readLast = useCallback(async () => {
    if (!client || !initialized || !CONTRACT_ADDRESS || !account?.address) return EMPTY_RESULT;
    const raw = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: CONTRACT_METHODS.GET_LAST_RESULT,
      args: [account.address],
    });
    const nextResult = normalizeResult(raw, EMPTY_RESULT);
    setResult(nextResult);
    return nextResult;
  }, [account?.address, client, initialized]);

  const readDebug = useCallback(async () => {
    if (!client || !initialized || !CONTRACT_ADDRESS || !account?.address) return debug;
    const raw = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: CONTRACT_METHODS.GET_LAST_DEBUG,
      args: [account.address],
    });
    const nextDebug = parseJson(raw, { error: 'no debug', eq: '', raw: '' });
    setDebug(nextDebug);
    return nextDebug;
  }, [account?.address, client, debug, initialized]);

  const refreshGallery = useCallback(async (limit = 20) => {
    if (!client || !initialized || !CONTRACT_ADDRESS) {
      setGallery([]);
      return [];
    }

    const raw = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: CONTRACT_METHODS.GET_GALLERY,
      args: [limit],
    });
    const nextGallery = normalizeGallery(raw);
    setGallery(nextGallery);
    return nextGallery;
  }, [client, initialized]);

  const generate = useCallback(async ({ mode, topic, audience, tone, constraints, seed }) => {
    setLoading(true);
    setError('');
    try {
      requireReady();
      const hash = await client.writeContract({
        address: CONTRACT_ADDRESS,
        functionName: CONTRACT_METHODS.GENERATE_CONTENT,
        args: [mode, topic, audience, tone, constraints, seed],
        value: 0n,
      });
      await client.waitForTransactionReceipt({
        hash,
        status: 'FINALIZED',
        retries: 120,
        interval: 4000,
      });
      await readDebug();
      return await readLast();
    } catch (err) {
      const message = err?.message || 'Generation failed.';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, [client, readDebug, readLast, requireReady]);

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
      });
      await client.waitForTransactionReceipt({
        hash,
        status: 'FINALIZED',
        retries: 80,
        interval: 4000,
      });
      await refreshGallery();
      await readDebug();
    } catch (err) {
      const message = err?.message || 'Could not save to gallery.';
      setError(message);
      throw new Error(message);
    } finally {
      setSaving(false);
    }
  }, [client, readDebug, refreshGallery, requireReady]);

  return {
    initialized,
    loading,
    saving,
    error,
    result,
    debug,
    gallery,
    generate,
    saveLastToGallery,
    readLast,
    readDebug,
    refreshGallery,
  };
}
