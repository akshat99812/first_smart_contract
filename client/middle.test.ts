import { expect, test } from "bun:test";
import { LiteSVM } from "litesvm";
import {
  Transaction,
  SystemProgram,
  Keypair,
  LAMPORTS_PER_SOL,
  TransactionInstruction,
  PublicKey
} from "@solana/web3.js";


test("cpi works as expected",async ()=>{
  let svm = new LiteSVM();
  
  let doubleContract = PublicKey.unique();
  let cpiContract = PublicKey.unique();
  
  svm.addProgramFromFile(doubleContract,"../double/counter.so")
  svm.addProgramFromFile(cpiContract,"../middle/middle.so")
  
  let usrAcc =new Keypair()
  let dataAcc=new Keypair()
  
  // Airdrop some SOL to payer
  svm.airdrop(usrAcc.publicKey, BigInt(LAMPORTS_PER_SOL));

  let blockhash = svm.latestBlockhash();
  
  createDataAcc(svm,dataAcc,usrAcc,doubleContract)
  
  const ix = new TransactionInstruction({
    keys: [
      {pubkey:dataAcc.publicKey ,isSigner:false ,isWritable:true},
      {pubkey:doubleContract ,isSigner:false ,isWritable:true},
    ],
    programId: doubleContract,
    data: Buffer.from("",)
  })
  
  blockhash = svm.latestBlockhash();
  let txn = new Transaction().add(ix);
  txn.recentBlockhash = blockhash;
  txn.feePayer = usrAcc.publicKey;
  txn.sign(usrAcc);
  
  svm.sendTransaction(txn);
  
  const dataAccountData = svm.getAccount(dataAcc.publicKey)
  expect(dataAccountData.data[0]).toBe(1);
  expect(dataAccountData.data[1]).toBe(0);
  expect(dataAccountData.data[2]).toBe(0);
  expect(dataAccountData.data[3]).toBe(0);
})

function createDataAcc(svm: LiteSVM, dataAccount :Keypair,payer:Keypair,contractPubKey:PublicKey){
  let blockhash = svm.latestBlockhash();
  const ixs = [
    SystemProgram.createAccount({
      fromPubkey: payer.publicKey,
      newAccountPubkey: dataAccount.publicKey,
      lamports: Number(svm.minimumBalanceForRentExemption(BigInt(4))),
      space:4,
      programId :contractPubKey
    }),
  ];

  const tx = new Transaction();
  tx.recentBlockhash = blockhash;
  tx.feePayer = payer.publicKey;
  tx.add(...ixs);
  tx.sign(dataAccount,payer);

  svm.sendTransaction(tx);
}