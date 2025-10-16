import { expect, test } from "bun:test";
import { LiteSVM } from "litesvm";
import {
  Transaction,
  SystemProgram,
  Keypair,
  LAMPORTS_PER_SOL,
  TransactionInstruction,
} from "@solana/web3.js";

test("Data account initialization", async () => {
  const svm = new LiteSVM();

  // Generate a dummy program key (not needed for SystemProgram transfer)
  const programKeypair = Keypair.generate();
  svm.addProgramFromFile(programKeypair.publicKey, "../double/counter.so");

  const payer = Keypair.generate();
  const dataAccount = Keypair.generate();

  // Airdrop some SOL to payer
  svm.airdrop(payer.publicKey, BigInt(LAMPORTS_PER_SOL));

  let blockhash = svm.latestBlockhash();

  const ixs = [
    SystemProgram.createAccount({
      fromPubkey: payer.publicKey,
      newAccountPubkey: dataAccount.publicKey,
      lamports: Number(svm.minimumBalanceForRentExemption(BigInt(4))),
      space:4,
      programId :programKeypair.publicKey
    }),
  ];

  const tx = new Transaction();
  tx.recentBlockhash = blockhash;
  tx.feePayer = payer.publicKey;
  tx.add(...ixs);
  tx.sign(dataAccount,payer);

  svm.sendTransaction(tx);

  const balanceAfter = svm.getBalance(dataAccount.publicKey);
  expect(balanceAfter).toBe(svm.minimumBalanceForRentExemption(BigInt(4)));
  
  
  //
  function doubleIt(){
    const ix2 = new TransactionInstruction({
      keys: [
        {pubkey:dataAccount.publicKey ,isSigner:false ,isWritable:true},
      ],
      programId: programKeypair.publicKey,
      data: Buffer.from("",)
    })
    
    blockhash = svm.latestBlockhash();
    const tx2 = new Transaction();
    tx2.recentBlockhash = blockhash;
    tx2.feePayer = payer.publicKey;
    tx2.add(ix2);
    tx2.sign(dataAccount,payer);
    svm.sendTransaction(tx2);
    svm.expireBlockhash();
  }
  for (let i = 0; i < 4;i++){
    doubleIt();
  }
  
  const newDataAcc = svm.getAccount(dataAccount.publicKey);
  expect(newDataAcc.data[0]).toBe(8);
  expect(newDataAcc.data[1]).toBe(0);
  expect(newDataAcc.data[2]).toBe(0);
  expect(newDataAcc.data[3]).toBe(0);
});
