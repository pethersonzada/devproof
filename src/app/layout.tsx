import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
const inter=Inter({subsets:["latin"],variable:"--font-body",display:"swap"});
const mono=JetBrains_Mono({subsets:["latin"],variable:"--font-mono",display:"swap"});
import "./globals.css";
export const metadata:Metadata={title:"DevProof | Seu código em evidências",description:"Transforme projetos públicos do GitHub em evidências técnicas, currículos revisáveis e preparação para entrevistas."};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="pt-BR" className={inter.variable+" "+mono.variable}><body>{children}</body></html>;
}
