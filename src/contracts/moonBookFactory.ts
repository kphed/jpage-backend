import { PublicClient } from 'viem';
import moonBookFactoryAbi from './abis/moonBookFactory';

export const CONTRACT_ADDRESS = '0x00876711a9ae5d143a860118f3ddb675479a5477';
const CONTRACT_CREATION_BLOCK = BigInt(17059546);

export const setCreateBookEventFilter = async (
  client: PublicClient,
  fromBlock = CONTRACT_CREATION_BLOCK
) =>
  client.createContractEventFilter({
    fromBlock,
    abi: moonBookFactoryAbi,
    address: CONTRACT_ADDRESS,
    eventName: 'CreateBook',
  });

export const getCreateBookEventFilterLogs = async (
  client: PublicClient,
  filter: any
) =>
  client.getFilterLogs({
    filter,
  });

export const watchCreateBookEvents = (
  client: PublicClient,
  callback: (logs: any) => any
) =>
  client.watchContractEvent({
    abi: moonBookFactoryAbi,
    address: CONTRACT_ADDRESS,
    eventName: 'CreateBook',
    onLogs: callback,
  });
