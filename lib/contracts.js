// ==========================================
// BoostVault Contract Configuration
// ==========================================

// BoostVault Contract (Ethereum Mainnet)
export const VAULT_ADDRESS =
  "0x52c0D07abdB8D0748749A7308A32A522FCFAD0DE";

// Official Lido stETH (Ethereum Mainnet)
export const STETH_ADDRESS =
  "0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84";

// ==========================================
// BoostVault ABI
// ==========================================

export const vaultABI = [
  // Write Functions
  "function deposit(uint256 amount)",
  "function withdraw(uint256 amount)",
  "function harvest()",

  // Read Functions
  "function principalOf(address) view returns (uint256)",
  "function totalPrincipal() view returns (uint256)",
  "function availableYield() view returns (uint256)",
  "function beneficiary() view returns (address)",

  // Events
  "event Deposited(address indexed donor, uint256 amount)",
  "event Withdrawn(address indexed donor, uint256 amount)",
  "event Harvested(uint256 amount)"
];

// ==========================================
// stETH ABI
// ==========================================

export const stethABI = [
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address owner) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)"
];