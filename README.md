# DraftZero

DraftZero is an industrial-grade high-fidelity drafting engine built on GenLayer. It transforms rough requirements into structured content assets—YouTube scripts, X threads, blog outlines, and image prompt packs—verified by decentralized intelligent contracts and archived onchain.

## The Vision

In the era of rapid content production, DraftZero prioritizes **fidelity** and **structure**. By leveraging GenLayer's intelligent contracts, we move beyond simple chat interfaces to a deterministic, schema-driven drafting process that outputs ready-to-use artifacts.

## Features

- **Industrial Logic Engine**: Uses GenLayer intelligent contracts to request and validate structured JSON output.
- **High-Fidelity Modes**: Calibrated profiles for scripts, threads, outlines, landing pages, and image prompts.
- **Onchain Archive**: Save verified drafts to a public, immutable gallery for lightweight browsing.
- **System Trace**: Full visibility into the contract's execution trace and fallback metadata.
- **Dual Signer Support**: Native support for browser session signers and MetaMask on GenLayer StudioNet.

## Technical Setup

### Smart Contract

The core logic resides in a GenLayer intelligent contract. Deploy the following file using the GenLayer Studio:

```text
contract/DraftZero.py
```

After deployment, update your environment configuration:

```bash
VITE_CONTRACT_ADDRESS=0xYOUR_DEPLOYED_DRAFTZERO_ADDRESS
```

### Frontend Application

The frontend is a high-contrast industrial interface built with React and Vite.

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Protocol Functions

| Function | Description |
|---|---|
| `generate_content` | Executes the drafting logic via nondeterministic validators. |
| `save_last_to_gallery` | Commits the last generated draft to the onchain archive. |
| `get_last_result` | Retrieves the latest high-fidelity draft for the caller. |
| `get_gallery` | Fetches recent drafts from the public archive. |

## Identity

**DraftZero** is designed for builders who require structure. It replaces the "blank page" problem with a systematic, high-fidelity starting point.
