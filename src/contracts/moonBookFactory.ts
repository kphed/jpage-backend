import { PublicClient } from 'viem';
import moonBookFactoryAbi from './abis/moonBookFactory';

const CONTRACT_ADDRESS = '0x89fa1550cd36ee104d5f2382ff90424fc7a8af0f';
const CONTRACT_CREATION_BLOCK = BigInt(17059540);

export const getCreateBookEventFilterLogs = async (client: PublicClient) =>
  client.getFilterLogs({
    filter: await client.createContractEventFilter({
      fromBlock: CONTRACT_CREATION_BLOCK,
      abi: moonBookFactoryAbi,
      address: CONTRACT_ADDRESS,
      eventName: 'CreateBook',
    }),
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
