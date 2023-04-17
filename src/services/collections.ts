import Promise from 'bluebird';
import viem from '../contracts/viem';
import redis from '../store';
import {
  CONTRACT_ADDRESS,
  setCreateBookEventFilter,
  getCreateBookEventFilterLogs,
  watchCreateBookEvents,
} from '../contracts/moonBookFactory';

const RPC_URL = 'http://44.205.193.176:8545';

let viemClient: any;
let redisClient: any;

const updateCollections = async (log: any) => {
  const { collection, book } = log.args;

  await redisClient.hSet('collections', collection, book);
};

const setUp = async () => {
  viemClient = viem(RPC_URL);
  redisClient = await redis();

  const lastBlockNumber = await redisClient.get('lastBlockNumber');
  const ready =
    !!(await redisClient.get('factory')) &&
    !!lastBlockNumber &&
    !!(await redisClient.hLen('collections'));

  if (ready) {
    const createBookEventFilter: any = await setCreateBookEventFilter(
      viemClient,
      lastBlockNumber
    );
    const createBookEventFilterChanges: any =
      await getCreateBookEventFilterLogs(viemClient, createBookEventFilter);

    await Promise.each(createBookEventFilterChanges, updateCollections);
  } else {
    // Omitting the fromBlock parameter will default to the contract's creation block
    const createBookEventFilter: any = await setCreateBookEventFilter(
      viemClient
    );
    const createBookEventFilterChanges: any =
      await getCreateBookEventFilterLogs(viemClient, createBookEventFilter);

    await redisClient.set('factory', CONTRACT_ADDRESS);
    await redisClient.set(
      'lastBlockNumber',
      createBookEventFilterChanges[
        createBookEventFilterChanges.length - 1
      ].blockNumber.toString()
    );

    await Promise.each(createBookEventFilterChanges, updateCollections);
  }

  watchCreateBookEvents(
    viemClient,
    async (logs: any[]) => await Promise.each(logs, updateCollections)
  );
};

setUp();
