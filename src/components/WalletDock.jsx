import { CheckCircle2, Copy, LogOut, PlugZap, Wallet } from 'lucide-react';
import { useState } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { shortAddress } from '@/lib/json';

export function WalletDock() {
  const { account, walletType, error, connectMetaMask, disconnectWallet } = useWallet();
  const [copied, setCopied] = useState(false);
  const address = account?.address || '';

  const copyAddress = async () => {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="wallet-dock">
      <div className="wallet-chip">
        <Wallet size={16} />
        <span>{walletType === 'metamask' ? 'MetaMask' : 'Session'}</span>
        <strong>{shortAddress(address)}</strong>
      </div>
      <button type="button" className="icon-btn" onClick={copyAddress} title="Copy address">
        {copied ? <CheckCircle2 size={17} /> : <Copy size={17} />}
      </button>
      {walletType === 'metamask' ? (
        <button type="button" className="icon-btn" onClick={disconnectWallet} title="Return to session signer">
          <LogOut size={17} />
        </button>
      ) : (
        <button type="button" className="text-btn" onClick={connectMetaMask}>
          <PlugZap size={17} />
          Connect wallet
        </button>
      )}
      {error && <div className="wallet-error">{error}</div>}
    </div>
  );
}
