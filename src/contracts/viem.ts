import { createPublicClient, PublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';

let _client: PublicClient;

export default (rpcUrl = 'http://localhost:8545'): PublicClient => {
  if (!_client) {
    _client = createPublicClient({
      chain: mainnet,
      transport: http(rpcUrl),
    });
  }

  return _client;
};
