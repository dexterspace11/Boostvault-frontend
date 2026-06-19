export const VAULT_ADDRESS = "0x52c0D07abdB8D0748749A7308A32A522FCFAD0DE";

export const STETH_ADDRESS = "0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84";

export const vaultABI = [
  "function deposit(uint256 amount)",
  "function withdraw(uint256 amount)",
  "function principalOf(address) view returns (uint256)",
  "function totalPrincipal() view returns (uint256)",
  "function availableYield() view returns (uint256)",
  "function beneficiary() view returns (address)"
];

export const stethABI = [
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address owner) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)"
];