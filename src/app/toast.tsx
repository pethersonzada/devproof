"use client";
import {useEffect,useRef,useState} from "react";

const eventName="devproof:toast";
export function notify(message:string){window.dispatchEvent(new CustomEvent<string>(eventName,{detail:message}));}

export default function Toast(){
 const [message,setMessage]=useState("");
 const timeout=useRef<number|undefined>(undefined);
 useEffect(()=>{
  function receive(event:Event){
   const text=(event as CustomEvent<string>).detail;
   window.clearTimeout(timeout.current);
   setMessage(text);
   timeout.current=window.setTimeout(()=>setMessage(""),3600);
  }
  window.addEventListener(eventName,receive);
  return ()=>{window.removeEventListener(eventName,receive);window.clearTimeout(timeout.current);};
 },[]);
 return <div className="toast-region" aria-live="polite" aria-atomic="true">{message&&<div className="toast" role="status"><span className="toast-check" aria-hidden="true">{message.startsWith("Não")?"!":"✓"}</span><span>{message}</span><button type="button" aria-label="Dispensar notificação" onClick={()=>setMessage("")}>×</button></div>}</div>;
}
