import type {Group,Scan} from "./model.ts";
import {own} from "./engine.ts";
import {cvSkills,projectEdit,lines,type CvOptions} from "./cv.ts";

export const pillars=[["architecture","Arquitetura"],["quality","Qualidade & Testes"],["devops","DevOps & CI/CD"],["security","Segurança & Boas Práticas"],["other","Outros sinais"]] as const;
export type Pillar=typeof pillars[number][0];
export type TechnicalEvidence={id:string;project:string;repo:string;label:string;detail:string;url:string;pillar:Pillar;kind:string;used:boolean};
export function pillarFor(label:string,kind:string):Pillar{
 if(/testes|junit|pytest|vitest|jest|playwright|cypress|testing library|testcontainers/i.test(label))return "quality";
 if(/docker|github actions|kubernetes|terraform|maven|gradle|ci\/cd/i.test(label))return "devops";
 if(/autenticação|security|segurança|documentação|zod|tipagem estrita/i.test(label))return "security";
 if(kind==="signal"||/react|next\.js|spring|express|fastapi|django|flask|angular|vue|prisma|postgresql|mongodb|sqlalchemy|firebase|nestjs|nuxt|fastify/i.test(label))return "architecture";
 return "other";
}
export function technicalEvidence(groups:Group[],scans:Record<string,Scan>,options:CvOptions):TechnicalEvidence[]{
 const cvSkillsSet=new Set(cvSkills(groups,options));
 return groups.flatMap(group=>group.repos.flatMap(repo=>{
  const scan=own(scans,repo.name);if(!scan)return [];
  const edit=projectEdit(options,group.name),included=!edit.excluded&&!options.design.hidden.includes("projects");
  const rows=[...scan.evidence.map(e=>({label:e.skill,detail:e.detail,url:e.url,kind:e.kind})),...(scan.signals||[]).map(s=>({label:s.label,detail:s.detail,url:s.url,kind:"signal"}))];
  return rows.map((row,i)=>({...row,id:JSON.stringify([group.name,repo.name,row.url,row.label,i]),project:group.name,repo:repo.name,pillar:pillarFor(row.label,row.kind),used:(included&&options.design.showProjectStack&&group.skills.includes(row.label)&&!options.hiddenSkills.includes(row.label))||(!options.design.hidden.includes("skills")&&cvSkillsSet.has(row.label))||!!(included&&lines(edit.bullets||"").some(b=>b.includes(row.detail)))}));
 }));
}
export function pillarCounts(rows:TechnicalEvidence[]){return pillars.map(([id,label])=>({id,label,count:rows.filter(r=>r.pillar===id).length,projects:new Set(rows.filter(r=>r.pillar===id).map(r=>r.project)).size}));}
export const interviewThemes=[["architecture","Arquitetura"],["decisions","Decisões Técnicas"],["tradeoffs","Trade-offs"],["quality","Qualidade & Testes"]] as const;
export type Theme=typeof interviewThemes[number][0];
export type Level="intern"|"junior"|"mid";
export type PracticeQuestion={id:string;project:string;theme:Theme;question:string;context:string;source?:string;criteria:string[];outline:string[]};
export function practiceQuestions(groups:Group[],level:Level):PracticeQuestion[]{
 return groups.flatMap(g=>{
  const evidence=g.evidence.find(e=>e.kind!=="language"),signal=g.signals?.[0],quality=g.evidence.find(e=>pillarFor(e.skill,e.kind)==="quality");
  const context=g.repos.map(r=>r.name).join(", ")+(g.skills.length?" · Stack identificada: "+g.skills.join(", "):" · Apenas metadados disponíveis");
  const create=(theme:Theme,question:string,criteria:string[],detail?:string,source?:string):PracticeQuestion=>({id:JSON.stringify([g.name,level,theme]),project:g.name,theme,question,context:context+(detail?" · "+detail:""),source,criteria,outline:["Situação: descreva o problema real e as restrições.","Tarefa: delimite sua responsabilidade individual.","Ação: explique o que fez, por quê e como verificou.","Resultado: relate evidências ou resultados observados. Se não mediu, diga isso."]});
  return [
   create("architecture",level==="mid"?"Quais fronteiras e dependências você definiria para evoluir "+g.name+" sem aumentar o acoplamento?":level==="intern"?"Explique o objetivo e os componentes de "+g.name+".":"Como os componentes de "+g.name+" se organizam e se comunicam?",["Limites dos componentes","Fluxo de dados","Contribuição individual"],signal?.detail,signal?.url),
   create("decisions","Por que utilizar "+(g.skills.slice(0,3).join(", ")||"a abordagem atual")+" em "+g.name+"? "+(level==="mid"?"Como validaria a decisão em produção?":"Qual foi sua participação?"),["Contexto da escolha","Alternativas consideradas","Decisão justificada"],evidence?.detail,evidence?.url),
   create("tradeoffs",level==="mid"?"Que compromisso entre custo, desempenho e manutenção você revisaria em "+g.name+"?":"Qual limitação de "+g.name+" você identificou e como a melhoraria?",["Restrições reais","Alternativas e riscos","Validação da melhoria"]),
   create("quality",quality?"Como demonstraria o comportamento coberto pela evidência de testes em "+g.name+"?":"Como você testaria um comportamento importante de "+g.name+"?",["Cenários e falhas","Critérios verificáveis","Limites do que foi validado"],quality?.detail,quality?.url)
  ];
 });
}
