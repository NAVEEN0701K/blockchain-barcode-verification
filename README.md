# Blockchain Barcode Verification System

A web-based system that uses blockchain technology to verify product authenticity by scanning barcodes, helping consumers identify counterfeit goods.

## Features

- **Barcode Scanner**: Web-based camera scanner that works on desktop and mobile browsers
- **Blockchain Verification**: Smart contract on Polygon blockchain for product verification
- **IPFS Storage**: Decentralized storage for product details
- **Admin Dashboard**: Secure portal for manufacturers to register products

## Tech Stack

- **Frontend**: React.js with Next.js
- **Backend**: Node.js/Express API routes
- **Blockchain**: Solidity smart contracts on Polygon
- **Storage**: IPFS for decentralized data storage

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- MetaMask or another Ethereum wallet
- Polygon Mumbai testnet MATIC (for testing)

### Installation

1. Clone the repository:
   \`\`\`
   git clone https://github.com/yourusername/blockchain-barcode-verification.git
   cd blockchain-barcode-verification
   \`\`\`

2. Install dependencies:
   \`\`\`
   npm install
   \`\`\`

3. Create a `.env.local` file with the following variables:
   \`\`\`
   POLYGON_MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
   PRIVATE_KEY=your_private_key_here
   CONTRACT_ADDRESS=deployed_contract_address
   IPFS_PROJECT_ID=your_ipfs_project_id
   IPFS_PROJECT_SECRET=your_ipfs_project_secret
   \`\`\`

4. Run the development server:
   \`\`\`
   npm run dev
   \`\`\`

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Smart Contract Deployment

1. Compile the smart contract:
   \`\`\`
   npx hardhat compile
   \`\`\`

2. Deploy to Polygon Mumbai testnet:
   \`\`\`
   node scripts/deploy.js
   \`\`\`

3. Register as a manufacturer:
   \`\`\`
   node scripts/register-manufacturer.js
   \`\`\`

4. Register a product:
   \`\`\`
   node scripts/register-product.js 123456789012
   \`\`\`

5. Verify a product:
   \`\`\`
   node scripts/verify-product.js 123456789012
   \`\`\`

## Usage

### Verifying Products

1. Open the application in a web browser
2. Click "Start Scanning"
3. Point your camera at a product barcode
4. View the verification results

### Registering Products (Manufacturers)

1. Connect your wallet (must be a registered manufacturer)
2. Navigate to the Admin Dashboard
3. Fill in the product details
4. Submit the transaction to register the product on the blockchain

## Project Structure

- `/app` - Next.js application routes
- `/components` - React components
- `/contracts` - Solidity smart contracts
- `/lib` - Utility functions for blockchain and IPFS
- `/scripts` - Deployment and interaction scripts

## License

This project is licensed under the MIT License - see the LICENSE file for details.
