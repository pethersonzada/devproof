import test from "node:test";import assert from "node:assert/strict";import {initialCv,cvProjects,cvSkills,cvCoreSkills,suggestedBullets,suggestedDescription,cvText,avatarSource,sectionList,defaultDesign} from "../src/lib/cv.ts";
const a={name:"sample-api",repos:[],skills:["Java","Docker"],evidence:[{skill:"Docker",kind:"file",detail:"Dockerfile",url:"https://github.com/example/sample"}],description:"API de teste"},b={...a,name:"sample-web",skills:["TypeScript"],evidence:[]};
test("seleção, ordem e competências são independentes da importação",()=>{const options=initialCv();options.order=["sample-web","sample-api"];assert.equal(cvProjects([a,b],options)[0].name,b.name);options.projects[b.name]={excluded:true};options.hiddenSkills=["Docker"];options.extraSkills="SQL";assert.deepEqual(cvSkills([a,b],options),["Java","SQL"]);});
test("sugestões não inferem autoria nem resultados",()=>{assert.deepEqual(suggestedBullets(a),["Arquivos de configuração de contêiner identificados."]);});
test("exportação respeita exclusões e dados revisados",()=>{const options=initialCv();options.projects[b.name]={excluded:true};options.projects[a.name]={title:"API revisada",bullets:"Teste documentado"};const resume={name:"Pessoa",headline:"Dev",email:"",location:"",summary:"",education:"",experience:"",website:""};const text=cvText(resume,[a,b],{[a.name]:"Descrição revisada"},options,"https://github.com/example");assert.match(text,/API revisada/);assert.match(text,/Descrição revisada/);assert.doesNotMatch(text,/Sample Web/);});
test("rascunho de descrição usa metadados, sem alegar resultados",()=>{const group={...a,repos:[{name:"sample-api",description:"API para organizar pedidos"},{name:"sample-web",description:"Painel"}]};assert.equal(suggestedDescription(group),"API para organizar pedidos Componentes selecionados: sample-api, sample-web.");});

test("foto é opcional e restrita à origem GitHub ou upload local",()=>{const d=defaultDesign();assert.equal(avatarSource(d,"https://avatars.githubusercontent.com/u/1?v=4"),"https://avatars.githubusercontent.com/u/1?v=4");assert.equal(avatarSource(d,"https://example.com/photo"),"");d.photo=false;assert.equal(avatarSource(d,"https://avatars.githubusercontent.com/u/1"),"");});
test("texto respeita ordem, títulos, seções ocultas e personalizadas",()=>{const o=initialCv();o.design.hidden=["projects"];o.design.showGithub=false;o.design.custom=[{id:"custom-1",title:"Prêmios",content:"Reconhecimento"}];o.design.order=["custom-1","skills"];o.design.titles={skills:"Stack"};const resume={name:"Pessoa",headline:"Dev",email:"",location:"",summary:"",education:"",experience:"",website:""};const t=cvText(resume,[a],{},o,"https://github.com/example");assert.match(t,/PRÊMIOS[\s\S]*STACK/);assert.doesNotMatch(t,/PROJETOS|github.com/);assert.equal(sectionList(o.design)[0].id,"custom-1");});

test("prioridade manual respeita competências disponíveis e exclusões",()=>{
 const o=initialCv();o.extraSkills="SQL, React";o.skillOrder=["React","SQL","Docker","Java","TypeScript","Inexistente"];o.hiddenSkills=["Docker"];
 assert.deepEqual(cvSkills([a,b],o),["React","SQL","Java","TypeScript"]);
});
test("stack principal respeita ordem, limite e tecnologias visíveis",()=>{
 const o=initialCv();o.extraSkills="SQL, React, Git, Redis";o.skillOrder=["Redis","React","SQL","Git","Java","Docker","TypeScript"];o.coreSkills=[...o.skillOrder];o.hiddenSkills=["Docker"];
 assert.deepEqual(cvCoreSkills([a,b],o),["Redis","React","SQL","Git","Java"]);
});
test("perfis anteriores sem prioridade ou stack principal continuam válidos",()=>{
 const o=initialCv();delete o.skillOrder;delete o.coreSkills;
 assert.deepEqual(cvSkills([a,b],o),["Java","Docker","TypeScript"]);assert.deepEqual(cvCoreSkills([a,b],o),[]);
});
