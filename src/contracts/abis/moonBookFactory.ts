export default [
  {
    inputs: [
      {
        internalType: 'contract Moon',
        name: '_moon',
        type: 'address',
      },
    ],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },
  {
    inputs: [],
    name: 'AlreadyExists',
    type: 'error',
  },
  {
    inputs: [],
    name: 'InvalidAddress',
    type: 'error',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'address',
        name: 'caller',
        type: 'address',
      },
      {
        indexed: true,
        internalType: 'address',
        name: 'book',
        type: 'address',
      },
      {
        indexed: true,
        internalType: 'contract ERC721',
        name: 'collection',
        type: 'address',
      },
    ],
    name: 'CreateBook',
    type: 'event',
  },
  {
    inputs: [
      {
        internalType: 'contract ERC721',
        name: 'collection',
        type: 'address',
      },
    ],
    name: 'books',
    outputs: [
      {
        internalType: 'address',
        name: 'book',
        type: 'address',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      {
        internalType: 'contract ERC721',
        name: 'collection',
        type: 'address',
      },
    ],
    name: 'createBook',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'moon',
    outputs: [
      {
        internalType: 'contract Moon',
        name: '',
        type: 'address',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
];
