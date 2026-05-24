# SignalSmith

SignalSmith is a GenLayer creator studio for shaping rough briefs into structured content assets. It can produce YouTube scripts, X threads, blog outlines, landing copy, and image prompt packs, then save selected outputs into an onchain gallery.

## What It Does

- Generates structured JSON content through a GenLayer intelligent contract
- Supports creator-focused modes for scripts, threads, outlines, landing pages, and image prompts
- Stores the latest generated result per account
- Saves selected outputs to a public gallery
- Shows debug/fallback metadata from the contract
- Supports a browser session signer and MetaMask on GenLayer StudioNet

## Contract

Deploy this file in GenLayer Studio:

```text
contract/SignalSmith.py
```

It has no constructor inputs. After deployment, add the deployed address to `.env.local`:

```bash
VITE_CONTRACT_ADDRESS=0xYOUR_DEPLOYED_SIGNALSMITH_CONTRACT
```

## Frontend

Install and run:

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

## Contract Functions Used

| Function | Args | Description |
|---|---|---|
| `generate_content` | mode, topic, audience, tone, constraints, seed | Creates and stores the sender's latest generated artifact |
| `save_last_to_gallery` | none | Saves the sender's latest artifact to the public gallery |
| `get_last_result` | user_address | Reads the sender's latest generated result |
| `get_last_debug` | user_address | Reads the sender's latest debug/fallback info |
| `get_gallery` | limit | Reads recent public gallery items |

## Notes

The frontend intentionally ships with a placeholder contract address. Deploy the contract first, send the address back, and the app can be wired by setting `VITE_CONTRACT_ADDRESS`.
