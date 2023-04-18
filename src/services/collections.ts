import * as dotenv from 'dotenv';

dotenv.config();

import Promise from 'bluebird';
import viem from '../contracts/viem';
import redis from '../store';
import {
  CONTRACT_ADDRESS,
  setCreateBookEventFilter,
  getCreateBookEventFilterLogs,
  watchCreateBookEvents,
} from '../contracts/moonBookFactory';

let viemClient: any;
let redisClient: any;

const RPC_URL = process.env.RPC_URL || 'http://localhost:8545';

const setUp = async () => {
  viemClient = viem(RPC_URL);
  const r = await redis();

  const lastBlockNumber = await r.lastBlockNumber.get();
  const ready =
    !!(await r.factory.get()) &&
    !!lastBlockNumber &&
    !!(await r.collections.length());

  const updateCollections = async (log: any) => {
    const { collection, book } = log.args;

    await r.collections.set(collection, book);
  };

  if (ready) {
    const createBookEventFilter: any = await setCreateBookEventFilter(
      viemClient,
      BigInt(lastBlockNumber)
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
