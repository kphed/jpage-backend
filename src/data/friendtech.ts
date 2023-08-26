require("dotenv").config();

import axios from "axios";
import { createWalletClient, http } from "viem";
import { base } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

const PRIVY_APP_ID = process.env.PRIVY_APP_ID || "cll35818200cek208tedmjvqp";
const WALLET_ADDRESS = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
const PRIVATE_KEY =
    "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const account = privateKeyToAccount(PRIVATE_KEY);
const client = createWalletClient({
    account,
    chain: base,
    transport: http("https://developer-access-mainnet.base.org"),
});

export const main = async () => {
    const initResponse = await axios.post(
        "https://auth.privy.io/api/v1/siwe/init",
        {
            address: WALLET_ADDRESS,
        },
        {
            headers: {
                "Privy-App-Id": PRIVY_APP_ID,
                "Content-Type": "application/json",
                Accept: "application/json",
            },
        }
    );
    const nonce = initResponse.data.nonce;
    const issuanceTime = new Date().toISOString();
    const r = "localhost:3000";
    const o = WALLET_ADDRESS;
    const l =
        "By signing, you are proving you own this wallet and logging in. This does not initiate a transaction or cost any fees.";
    const n = "http://localhost:3000";
    const t = "8453";
    const a = nonce;
    const i = issuanceTime;

    const message = `${r} wants you to sign in with your Ethereum account:
${o}

${l}

URI: ${n}
Version: 1
Chain ID: ${t}
Nonce: ${a}
Issued At: ${i}
Resources:
- https://privy.io`;

    // console.log("Message:", message);

    const signature = await client.signMessage({
        account,
        message,
    });

    // const finalSignature = ethUtil.toRpcSig(signature.v, signature.r, signature.s);

    // console.log("signature:", signature);

    const headers = {
        Accept: "application/json",
        "Content-Type": "application/json",
        "Privy-Client": "react-auth:1.30.2",
        "Privy-App-Id": "cll35818200cek208tedmjvqp",
        Origin: "http://localhost:3000",
        Referer: "http://localhost:3000/",
        "Sec-Ch-Ua":
            '"Chromium";v="116", "Not)A;Brand";v="24", "Google Chrome";v="116"',
        "Sec-Ch-Ua-Platform": "Windows",
        "Sec-Fetch-Dest": "empty",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Site": "cross-site",
        "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36",
        // ... add any other headers you think are necessary
    };

    const payload = {
        chainId: "eip155:8453",
        connectorType: "injected",
        message,
        signature: signature,
        walletClientType: "metamask",
    };

    const FT_BASE_URL = "https://prod-api.kosetto.com";

    const { data } = await axios.post(
        "https://auth.privy.io/api/v1/siwe/authenticate",
        payload,
        {
            headers: headers,
        }
    );

    const sig_headers = {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: data.token,
        // ... add any other headers you think are necessary
    };

    const sig_payload = {
        address: data.user.linked_accounts[0].address,
    };

    const sigResponse = await axios.post(
        FT_BASE_URL + "/signature",
        sig_payload,
        {
            headers: sig_headers,
        }
    );

    return sigResponse.data.token;
};
