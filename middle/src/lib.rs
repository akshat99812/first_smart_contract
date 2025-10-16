use solana_program::{
    account_info::{AccountInfo,next_account_info},
    entrypoint,
    entrypoint::ProgramResult,
    pubkey::Pubkey,
    instruction::{AccountMeta,Instruction},
    program::invoke,
};


entrypoint!(process_instruction);


fn process_instruction(
    program_id: &Pubkey,
    accounts:&[AccountInfo],  //data account
    instruction_data: &[u8]
)-> ProgramResult{
    
    let mut iter = accounts.iter();
    
    let data_account = next_account_info(&mut iter)?;
    let double_program_account = next_account_info(&mut iter)?;
    
    let itxn = Instruction {
        program_id: *double_program_account.key,
        accounts: vec![
            AccountMeta{
                is_signer:true,
                is_writable:true,
                pubkey: *data_account.key
        }],
        data: vec![]
    };
    
    invoke(&itxn, &[data_account.clone()]);
    
    Ok(())
}