import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { parseEther, formatEther } from "viem";
const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ACCENT = "#3b82f6";
const ABI = [
  { name:"addLiquidity", type:"function", stateMutability:"payable", inputs:[], outputs:[] },
  { name:"removeLiquidity", type:"function", stateMutability:"nonpayable", inputs:[{name:"shareAmt",type:"uint256"}], outputs:[] },
  { name:"getShare", type:"function", stateMutability:"view", inputs:[{name:"user",type:"address"}], outputs:[{type:"uint256"}] },
  { name:"getMyEth", type:"function", stateMutability:"view", inputs:[{name:"user",type:"address"}], outputs:[{type:"uint256"}] },
  { name:"totalLiquidity", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
  { name:"totalShares", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
  { name:"totalProviders", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
] as const;
const s: Record<string,React.CSSProperties> = {
  page:{minHeight:"100vh",background:"#080b14",color:"#e2e8f0",fontFamily:"Inter,sans-serif",padding:"24px"},
  header:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:32},
  title:{fontSize:24,fontWeight:700,color:ACCENT},
  tabs:{display:"flex",gap:8,marginBottom:24},
  tab:(a:boolean)=>({padding:"8px 20px",borderRadius:8,border:"none",cursor:"pointer",background:a?ACCENT:"#1e2533",color:a?"#000":"#94a3b8",fontWeight:600}),
  card:{background:"#111827",borderRadius:12,padding:20,marginBottom:16,border:"1px solid #1e2533"},
  label:{display:"block",fontSize:13,color:"#94a3b8",marginBottom:6},
  input:{width:"100%",background:"#1e2533",border:"1px solid #374151",borderRadius:8,padding:"10px 14px",color:"#e2e8f0",fontSize:14,boxSizing:"border-box" as const,marginBottom:14},
  btn:{background:ACCENT,color:"#000",border:"none",borderRadius:8,padding:"10px 20px",fontWeight:700,cursor:"pointer",fontSize:14},
  stat:{background:"#0f172a",borderRadius:8,padding:16,textAlign:"center" as const},
};
export default function App(){
  const {isConnected,address}=useAccount();
  const [tab,setTab]=useState<"pool"|"add"|"remove">("pool");
  const [addAmt,setAddAmt]=useState("0.01");
  const [removeAmt,setRemoveAmt]=useState("100");
  const {writeContract,data:hash,isPending}=useWriteContract();
  const {isLoading:confirming}=useWaitForTransactionReceipt({hash});
  const {data:liquidity}=useReadContract({address:ADDR,abi:ABI,functionName:"totalLiquidity"});
  const {data:providers}=useReadContract({address:ADDR,abi:ABI,functionName:"totalProviders"});
  const {data:myShares}=useReadContract({address:ADDR,abi:ABI,functionName:"getShare",args:[address!],query:{enabled:!!address}});
  const {data:myEth}=useReadContract({address:ADDR,abi:ABI,functionName:"getMyEth",args:[address!],query:{enabled:!!address}});
  const busy=isPending||confirming;
  return(
    <div style={s.page}>
      <div style={s.header}><div><div style={s.title}>💧 XenonPool</div><div style={{fontSize:13,color:"#64748b"}}>ETH liquidity pool</div></div><ConnectButton/></div>
      {!isConnected?<div style={{textAlign:"center",padding:60,color:"#64748b"}}>Connect wallet to provide liquidity</div>:(
        <><div style={s.tabs}><button style={s.tab(tab==="pool")} onClick={()=>setTab("pool")}>Pool Info</button><button style={s.tab(tab==="add")} onClick={()=>setTab("add")}>Add</button><button style={s.tab(tab==="remove")} onClick={()=>setTab("remove")}>Remove</button></div>
        {tab==="pool"&&<>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
            <div style={s.stat}><div style={{fontSize:12,color:"#64748b"}}>Total Liquidity</div><div style={{fontSize:20,fontWeight:700,color:ACCENT}}>{formatEther(liquidity??0n)} ETH</div></div>
            <div style={s.stat}><div style={{fontSize:12,color:"#64748b"}}>Providers</div><div style={{fontSize:20,fontWeight:700}}>{providers?.toString()??0}</div></div>
          </div>
          <div style={s.card}><div style={{fontWeight:700,marginBottom:12}}>My Position</div>
            <div style={{display:"flex",gap:20}}><div><div style={{fontSize:12,color:"#64748b"}}>Shares</div><div style={{fontWeight:700}}>{myShares?.toString()??0}</div></div><div><div style={{fontSize:12,color:"#64748b"}}>Value</div><div style={{fontWeight:700,color:ACCENT}}>{formatEther(myEth??0n)} ETH</div></div></div>
          </div>
        </>}
        {tab==="add"&&<div style={s.card}><div style={{fontWeight:700,marginBottom:16}}>Add Liquidity</div>
          <label style={s.label}>ETH Amount</label><input type="number" style={s.input} value={addAmt} onChange={e=>setAddAmt(e.target.value)} step="0.001"/>
          <button style={{...s.btn,opacity:busy?0.6:1}} onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"addLiquidity",value:parseEther(addAmt||"0")})} disabled={busy}>{busy?"Processing...":"Add Liquidity 💧"}</button>
        </div>}
        {tab==="remove"&&<div style={s.card}><div style={{fontWeight:700,marginBottom:16}}>Remove Liquidity</div>
          <div style={{fontSize:13,color:"#94a3b8",marginBottom:12}}>Your shares: {myShares?.toString()??0}</div>
          <label style={s.label}>Shares to Remove</label><input type="number" style={s.input} value={removeAmt} onChange={e=>setRemoveAmt(e.target.value)}/>
          <button style={{...s.btn,opacity:busy?0.6:1}} onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"removeLiquidity",args:[BigInt(removeAmt||"0")]})} disabled={busy}>{busy?"Processing...":"Remove Liquidity"}</button>
        </div>}</>
      )}
    </div>
  );
}