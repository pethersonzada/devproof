import {test,expect} from "@playwright/test";
const repo=(name,language)=>({name,owner:"example",url:"https://github.com/example/"+name,description:"Projeto de demonstração",language,updatedAt:"2026-01-01",fork:false,archived:false,branch:"main",stars:0});
const repos=[repo("bevans-webapp","TypeScript"),repo("bevans-backend","Java")];
const profile={profile:{login:"example",name:"Pessoa de teste",bio:"Desenvolvimento",avatar:"",url:"https://github.com/example",publicRepos:2},repos,truncated:false};
test("Fluxo completo: importar, agrupar, analisar, comparar e exportar",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/api/profile?*",route=>route.fulfill({json:profile}));
 await page.route("**/api/scan?*",route=>{
   const r=repos.find(r=>r.name===new URL(route.request().url()).searchParams.get("repo"));
   const skill=r.language==="Java"?"Spring Boot":"Next.js";
   return route.fulfill({json:{repo:r,commit:"a".repeat(40),warnings:["Evidência de teste."],evidence:[{skill,kind:"dependency",detail:"Dependência em manifesto",url:r.url+"/blob/"+"a".repeat(40)+"/manifest"}]}});
 });
 await page.goto("/");
 await page.getByLabel("Perfil público do GitHub").fill("example");
 await page.getByRole("button",{name:"Importar projetos"}).click();
 await expect(page.getByRole("heading",{name:"Pessoa de teste"})).toBeVisible();
 await expect(page.locator(".hero")).toHaveCount(0);
 await page.getByLabel("Opções da sessão").click();
 await page.getByRole("button",{name:"Ativar tema escuro"}).click();
 await expect(page.locator(".app-root")).toHaveAttribute("data-theme","dark");
 await page.getByRole("button",{name:"Ativar tema claro"}).click();await page.getByLabel("Opções da sessão").click();
 await page.getByRole("button",{name:"Só selecionados"}).click();
 await expect(page.locator(".repo")).toHaveCount(2);
 await page.getByRole("button",{name:"Só selecionados"}).click();
 await page.getByRole("button",{name:"Aplicar sugestões de grupo"}).click();await page.locator(".repo-options summary").first().click();
 await expect(page.getByLabel("Grupo de bevans-webapp")).toHaveValue("bevans");
 await page.getByRole("button",{name:"Analisar selecionados"}).click();
 await expect(page.getByRole("heading",{name:"O que os projetos demonstram"})).toBeVisible();
 await expect(page.getByRole("heading",{name:"bevans",exact:true})).toBeVisible();
 await expect(page.locator(".proof-card")).toHaveCount(1);
 await expect(page.getByRole("link",{name:"Fonte"})).toHaveCount(2);
 await page.getByRole("button",{name:"Vaga e entrevista"}).click();await page.getByText("Comparar requisitos de uma vaga",{exact:true}).click();
 await page.getByLabel("Descrição da vaga").fill("desenvolvedor");
 await expect(page.getByRole("heading",{name:"Precisamos de requisitos técnicos"})).toBeVisible();
 await expect(page.locator(".match-grid")).toHaveCount(0);
 await page.getByRole("button",{name:"Backend Java",exact:true}).click();
 await expect(page.getByLabel("Descrição da vaga")).toHaveValue(/Spring Boot/);
 await expect(page.getByText("Lista ilustrativa de Backend Java, não uma vaga real.")).toBeVisible();
 await page.getByLabel("Descrição da vaga").fill("Java, Next.js, Spring Boot e Docker");
 await expect(page.locator(".match-grid article").first()).toContainText("Spring Boot");
 await page.locator(".job-skill summary").filter({hasText:"Spring Boot"}).click();
 await expect(page.locator(".job-skill").filter({has:page.locator("summary").filter({hasText:"Spring Boot"})}).locator(".job-source a").filter({hasText:"Dependência em manifesto"})).toBeVisible();
 await expect(page.locator(".job-ranked")).toContainText("bevans");
 await expect(page.locator(".match-grid article").last()).toContainText("Docker");
 await page.getByRole("navigation",{name:"Etapas do DevProof"}).getByRole("button",{name:"Currículo",exact:true}).click();
 await page.getByLabel("Nome",{exact:true}).fill("Nome revisado");
 await page.getByRole("navigation",{name:"Conteúdo do currículo"}).getByRole("button",{name:"Projetos",exact:true}).click();
 await page.getByRole("textbox",{name:"Descrição de bevans",exact:true}).fill("Descrição revisada pelo candidato.");
 await expect(page.locator("#print-resume")).toContainText("Descrição revisada pelo candidato.");
 await page.getByRole("button",{name:"Sugerir evidências técnicas"}).click();
 await expect(page.locator("#print-resume")).toContainText("Dependências declaradas");
 await page.getByRole("button",{name:"Preparar rascunho"}).click();
 await expect(page.locator("#print-resume")).toContainText("Perfil com projetos de software disponíveis no GitHub");
 await expect(page.locator("#print-resume")).toContainText("Descrição revisada pelo candidato.");
 await page.getByRole("navigation",{name:"Seções do currículo"}).getByRole("button",{name:"Design & Layout",exact:true}).click();
 await page.getByRole("button",{name:/Engenharia Moderna/}).click();
 await expect(page.locator("#print-resume")).toHaveClass(/template-modern/);
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);}
 await page.setViewportSize({width:1280,height:900});
 const download=page.waitForEvent("download");await page.getByRole("button",{name:"Baixar texto"}).click();expect((await download).suggestedFilename()).toBe("devproof-curriculo.txt");
 await page.emulateMedia({media:"print"});await expect(page.locator("#print-resume")).toBeVisible();await expect(page.locator(".editor")).toBeHidden();
 const pdf=await page.pdf({format:"A4"});expect(pdf.subarray(0,5).toString()).toBe("%PDF-");expect(pdf.length).toBeGreaterThan(1000);
 expect(errors).toEqual([]);
});
test("Layout sem overflow em diferentes tamanhos e erro da API visível",async({page})=>{
 await page.route("**/api/profile?*",route=>route.fulfill({status:429,json:{error:"Limite da API do GitHub."}}));
 await page.goto("/");
 for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 }
 await page.getByLabel("Perfil público do GitHub").fill("example");
 await page.getByRole("button",{name:"Importar projetos"}).click();
 await expect(page.locator("#import-error[role=alert]")).toContainText("Limite da API");
});

test("Preferência de tema persiste e nova sessão protege as edições",async({page})=>{
 await page.route("**/api/profile?*",route=>route.fulfill({json:profile}));
 await page.goto("/");
 await page.getByRole("button",{name:"Ativar tema escuro"}).click();
 await page.reload();
 await expect(page.locator(".app-root")).toHaveAttribute("data-theme","dark");
 await page.getByRole("button",{name:"Ativar tema claro"}).click();
 await page.getByLabel("Perfil público do GitHub").fill("example");
 await page.getByRole("button",{name:"Importar projetos"}).click();
 await expect(page.locator(".workbench")).toBeVisible();
 await page.getByLabel("Filtrar repositórios").fill("inexistente");
 await expect(page.getByRole("heading",{name:"Nenhum repositório encontrado"})).toBeVisible();
 await page.getByRole("button",{name:"Limpar filtros"}).click();
 await expect(page.locator(".repo")).toHaveCount(2);
 page.once("dialog",dialog=>dialog.dismiss());
 await page.getByRole("button",{name:"Nova sessão"}).click();
 await expect(page.locator(".workbench")).toBeVisible();
 page.once("dialog",dialog=>dialog.accept());
 await page.getByRole("button",{name:"Nova sessão"}).click();
 await expect(page.getByLabel("Perfil público do GitHub")).toBeVisible();
 await expect(page.locator(".workbench")).toHaveCount(0);
});

test("Editor permite organizar projetos, competências e formação",async({page})=>{
 await page.route("**/api/profile?*",route=>route.fulfill({json:profile}));await page.goto("/");await page.getByLabel("Perfil público do GitHub").fill("example");await page.getByRole("button",{name:"Importar projetos"}).click();await page.getByRole("navigation",{name:"Etapas do DevProof"}).getByRole("button",{name:"Currículo",exact:true}).click();
 const nav=page.getByRole("navigation",{name:"Seções do currículo"});await page.getByRole("navigation",{name:"Conteúdo do currículo"}).getByRole("button",{name:"Projetos",exact:true}).click();await page.getByRole("button",{name:"Subir bevans-backend"}).click();await expect(page.locator("#print-resume .resume-project").first()).toContainText("Bevans Backend");await page.getByRole("checkbox",{name:"Bevans Webapp"}).uncheck();await expect(page.locator("#print-resume .resume-project")).toHaveCount(1);
 await nav.getByRole("button",{name:"Tecnologias"}).click();const search=page.getByRole("combobox",{name:"Buscar tecnologias"});await search.fill("SQL");await search.press("Enter");await expect(page.locator("#print-resume [data-cv-section=skills]")).toContainText("SQL");await page.getByRole("button",{name:"Remover SQL",exact:true}).click();await expect(page.locator("#print-resume [data-cv-section=skills]")).not.toContainText("SQL");
 await nav.getByRole("button",{name:"Conteúdo",exact:true}).click();await page.getByRole("navigation",{name:"Conteúdo do currículo"}).getByRole("button",{name:"Trajetória"}).click();await page.getByRole("button",{name:"+ Adicionar formação"}).click();await page.getByLabel("Curso",{exact:true}).fill("ADS");await page.getByLabel("Instituição",{exact:true}).fill("Faculdade de teste");await expect(page.locator("#print-resume")).toContainText("ADS | Faculdade de teste");
});

test("Personalização da foto, aparência e seções do currículo",async({page})=>{
 const avatar="https://avatars.githubusercontent.com/u/42?v=4";
 const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1kAAAAAASUVORK5CYII=","base64");
 await page.route("https://avatars.githubusercontent.com/**",r=>r.fulfill({contentType:"image/png",body:png}));
 await page.route("**/api/profile?*",r=>r.fulfill({json:{...profile,profile:{...profile.profile,avatar}}}));
 await page.goto("/");await page.getByLabel("Perfil público do GitHub").fill("example");await page.getByRole("button",{name:"Importar projetos"}).click();await page.getByRole("navigation",{name:"Etapas do DevProof"}).getByRole("button",{name:"Currículo",exact:true}).click();
 const cv=page.locator("#print-resume");await expect(cv.getByRole("img",{name:"Foto de perfil"})).toHaveAttribute("src",avatar);
 await page.getByRole("navigation",{name:"Seções do currículo"}).getByRole("button",{name:"Design & Layout",exact:true}).click();await page.locator("summary").filter({hasText:"Foto de perfil"}).click();await page.getByLabel("Exibir foto no currículo").uncheck();await expect(cv.locator(".cv-avatar")).toHaveCount(0);await page.getByRole("button",{name:"Usar foto do GitHub"}).click();await expect(cv.locator(".cv-avatar")).toHaveCount(1);
 const localPng=await page.evaluate(()=>{const canvas=document.createElement("canvas");canvas.width=40;canvas.height=60;const ctx=canvas.getContext("2d");ctx.fillStyle="#285674";ctx.fillRect(0,0,40,60);return canvas.toDataURL("image/png").split(",")[1];});
 await page.getByLabel("Enviar foto do currículo").setInputFiles({name:"foto.png",mimeType:"image/png",buffer:Buffer.from(localPng,"base64")});
 await expect(cv.locator(".cv-avatar")).toHaveAttribute("src",/^data:image\/jpeg;base64,/);
 await page.getByRole("button",{name:"Usar foto do GitHub"}).click();
 await expect(cv.locator(".cv-avatar")).toHaveAttribute("src",avatar);
 await page.getByLabel("Formato da foto").selectOption("square");await expect(cv.locator(".cv-avatar")).toHaveClass(/shape-square/);
 await page.locator("summary").filter({hasText:"Página e composição"}).click();await page.getByLabel("Papel",{exact:true}).selectOption("Letter");await expect(page.locator(".preview-label")).toContainText("Letter");
 await page.getByLabel("Layout",{exact:true}).selectOption("columns");await expect(cv).toHaveAttribute("data-layout","columns");await page.getByLabel("Família tipográfica").selectOption("serif");await expect(cv).toHaveCSS("font-family",/Georgia/);
 await page.locator("summary").filter({hasText:"Seções e conteúdo"}).click();await page.getByLabel("Título da seção projects").fill("Portfólio técnico");await expect(cv.getByRole("heading",{name:"Portfólio técnico"})).toBeVisible();await page.getByRole("checkbox",{name:"Portfólio técnico",exact:true}).uncheck();await expect(cv.getByRole("heading",{name:"Portfólio técnico"})).toHaveCount(0);
 await page.locator("summary").filter({hasText:"Seções personalizadas"}).click();await page.getByRole("button",{name:"+ Adicionar seção personalizada"}).click();await page.getByLabel("Título da seção personalizada").fill("Voluntariado");await page.getByRole("textbox",{name:"Conteúdo",exact:true}).fill("Ação comunitária");await expect(cv).toContainText("Ação comunitária");
 await page.getByRole("button",{name:"Aplicar estilo simples para ATS"}).click();await expect(cv).toHaveAttribute("data-layout","single");await expect(cv.locator(".cv-avatar")).toHaveCount(0);
 await page.emulateMedia({media:"print"});await expect(cv).toBeVisible();const pdf=await page.pdf({preferCSSPageSize:true});expect(pdf.subarray(0,5).toString()).toBe("%PDF-");
});

test("Demonstração sem API, salvamento automático e recuperação",async({page})=>{
 let calls=0;await page.route("**/api/**",r=>{calls++;return r.abort();});
 await page.goto("/");await page.getByRole("button",{name:"Experimentar sem GitHub"}).click();
 await expect(page.locator("#print-resume")).toContainText("Alex Exemplo");await expect(page.getByText("DEMONSTRAÇÃO FICTÍCIA")).toBeVisible();
 await page.getByLabel("Nome",{exact:true}).fill("Pessoa revisada");await expect(page.locator(".cv-metrics")).toContainText("Salvo automaticamente");await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem("devproof:resume-draft:v1:demo")||"{}").resume?.name)).toBe("Pessoa revisada");
 await page.getByLabel("Opções da sessão").click();const download=page.waitForEvent("download");await page.getByRole("button",{name:"Baixar backup"}).click();expect((await download).suggestedFilename()).toBe("devproof-projeto.json");
 await page.reload();await page.getByRole("button",{name:"Experimentar sem GitHub"}).click();await page.getByRole("button",{name:"Recuperar rascunho local"}).click();await expect(page.locator("#print-resume")).toContainText("Pessoa revisada");expect(calls).toBe(0);
});

test("Regressão #15: currículo longo permanece dentro do papel e antes do rodapé",async({page})=>{
 const longRepos=Array.from({length:6},(_,i)=>({...profile.repos[0],name:"projeto-"+i,url:"https://github.com/example/projeto-"+i,description:("Descrição detalhada de funcionalidade e evidências do sistema. ").repeat(15)}));
 await page.route("**/api/profile?*",r=>r.fulfill({json:{...profile,repos:longRepos}}));
 await page.goto("/");await page.getByLabel("Perfil público do GitHub").fill("example");await page.getByRole("button",{name:"Importar projetos"}).click();
 await page.getByRole("navigation",{name:"Etapas do DevProof"}).getByRole("button",{name:"Currículo",exact:true}).click();
 const cv=page.locator("#print-resume");await expect(cv.locator(".resume-project")).toHaveCount(6);
 async function check(){const bounds=await page.evaluate(()=>{const paper=document.querySelector("#print-resume"),content=paper.querySelector(".cv-document-body"),footer=document.querySelector("footer.footer"),panel=document.querySelector(".resume-panel");return {paper:paper.getBoundingClientRect().bottom,content:content.getBoundingClientRect().bottom,footer:footer.getBoundingClientRect().top,panel:panel.getBoundingClientRect().bottom,overflow:paper.scrollHeight-paper.clientHeight};});expect(bounds.content).toBeLessThanOrEqual(bounds.paper+1);expect(bounds.paper).toBeLessThanOrEqual(bounds.panel+1);expect(bounds.panel).toBeLessThanOrEqual(bounds.footer+1);expect(bounds.overflow).toBeLessThanOrEqual(1);}
 for(const width of [1440,1024,390]){await page.setViewportSize({width,height:900});if(width===1024)await page.getByRole("button",{name:"Visualizar Folha",exact:true}).click();await expect(cv).toBeVisible();await expect(async()=>{await check();}).toPass();}
 await page.setViewportSize({width:1440,height:900});
 await page.getByRole("navigation",{name:"Seções do currículo"}).getByRole("button",{name:"Design & Layout",exact:true}).click();
 await page.locator("summary").filter({hasText:"Página e composição"}).click();await page.getByLabel("Papel",{exact:true}).selectOption("Letter");
 await page.setViewportSize({width:1440,height:900});await check();
 await page.getByLabel("Layout",{exact:true}).selectOption("columns");await check();
 await page.emulateMedia({media:"print"});const pdf=await page.pdf({preferCSSPageSize:true});expect(pdf.subarray(0,5).toString()).toBe("%PDF-");
});

test("Busca, teclado, categorias, prioridade, stack principal e personalização",async({page})=>{
 await page.setViewportSize({width:1366,height:768});await page.goto("/");await page.getByRole("button",{name:"Experimentar sem GitHub"}).click();
 const nav=page.getByRole("navigation",{name:"Seções do currículo"}),cv=page.locator("#print-resume"),skills=cv.locator("[data-cv-section=skills]");
 await nav.getByRole("button",{name:"Tecnologias",exact:true}).click();
 const search=page.getByRole("combobox",{name:"Buscar tecnologias"});
 await page.getByRole("button",{name:"Front-end",exact:true}).click();await search.fill("React");await expect(page.getByRole("option",{name:"+ React",exact:true})).toBeVisible();await search.press("Enter");
 await page.getByRole("button",{name:"Todas",exact:true}).click();
 for(const name of ["Docker","PostgreSQL","Rust","Tecnologia Exemplo","Kubernetes"]){await search.fill(name);await search.press("Enter");}
 await search.fill("React");await search.press("ArrowDown");await search.press("Escape");await expect(search).toHaveValue("");
 await page.getByRole("button",{name:"Subir Docker",exact:true}).click();
 for(const name of ["Docker","React","PostgreSQL","Rust","Tecnologia Exemplo"]){await page.getByRole("button",{name:"Marcar "+name+" como tecnologia principal",exact:true}).click();}
 await expect(page.getByRole("button",{name:"Marcar Kubernetes como tecnologia principal",exact:true})).toBeDisabled();
 await expect(skills.locator("strong")).toContainText("Docker · React · PostgreSQL · Rust · Tecnologia Exemplo");
 await nav.getByRole("button",{name:"Design & Layout",exact:true}).click();await page.getByRole("button",{name:/Executivo Minimalista/}).click();await expect(cv).toHaveClass(/template-compact/);
 await page.getByRole("button",{name:/Clássico ATS-Friendly/}).click();await expect(cv).toHaveAttribute("data-layout","single");
 await page.getByLabel("Densidade da folha").selectOption("detailed");await expect.poll(async()=>parseFloat(await cv.evaluate(el=>getComputedStyle(el).fontSize))).toBeCloseTo(11*96/72,1);
 await page.getByLabel("Idioma do currículo").selectOption("en");await expect(cv).toHaveAttribute("lang","en");await expect(skills.getByRole("heading",{name:"Technical skills"})).toBeVisible();await expect(skills.locator("strong")).toContainText("Core stack:");
 await page.getByLabel("Densidade da folha").selectOption("compact");const screenSize=await cv.evaluate(el=>getComputedStyle(el).fontSize);
 await expect(cv.locator(".cv-page-guide")).toBeVisible();await page.emulateMedia({media:"print"});await expect(cv).toHaveCSS("font-size",screenSize);await expect(cv.locator(".cv-page-guide")).toBeHidden();await expect(cv.locator(".resume-project").first()).toHaveCSS("break-inside","avoid");const pdf=await page.pdf({preferCSSPageSize:true});expect(pdf.subarray(0,5).toString()).toBe("%PDF-");
});

test("Backup JSON do currículo e alternância mobile",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/");await page.getByRole("button",{name:"Experimentar sem GitHub"}).click();
 const nav=page.getByRole("navigation",{name:"Seções do currículo"}),cv=page.locator("#print-resume");
 await expect(cv).toBeHidden();await page.getByLabel("Nome",{exact:true}).fill("Perfil para backup");
 await expect(page.locator(".cv-metrics")).toContainText("Salvo automaticamente");
 await nav.getByRole("button",{name:"Dados & Backup",exact:true}).click();
 const pending=page.waitForEvent("download");await page.getByRole("button",{name:"Exportar currículo em JSON",exact:true}).click();const download=await pending;expect(download.suggestedFilename()).toBe("devproof-curriculo.json");const file=await download.path();
 await nav.getByRole("button",{name:"Conteúdo",exact:true}).click();await page.getByLabel("Nome",{exact:true}).fill("Nome alterado");
 await nav.getByRole("button",{name:"Dados & Backup",exact:true}).click();page.once("dialog",d=>d.accept());await page.locator('input[aria-label="Importar currículo em JSON"]').setInputFiles(file);
 await expect(page.locator(".cv-metrics")).toContainText(/Backup importado|Salvo automaticamente/);
 await page.getByRole("button",{name:"Visualizar Folha",exact:true}).click();await expect(cv).toBeVisible();await expect(cv).toContainText("Perfil para backup");await expect(page.locator(".editor")).toBeHidden();
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.getByRole("button",{name:"Editar",exact:true}).click();await expect(cv).toBeHidden();await expect(nav).toBeVisible();
});

test("Visualizações e filtros mantêm a seleção; rate limit preserva projetos",async({page})=>{
 await page.setViewportSize({width:1366,height:768});const avatar="https://avatars.githubusercontent.com/u/42?v=4";await page.route("https://avatars.githubusercontent.com/**",r=>r.fulfill({contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="54" height="54"><rect width="54" height="54" fill="navy"/></svg>'}));
 await page.route("**/api/profile?*",r=>r.fulfill({json:{...profile,profile:{...profile.profile,avatar},repos:repos.map(r=>({...r,sizeKb:1024}))}}));
 let scans=0;await page.route("**/api/scan?*",r=>{scans++;return r.fulfill({status:429,json:{error:"Limite da API do GitHub"}});});
 await page.goto("/");await page.getByLabel("Perfil público do GitHub").fill("example");await page.getByRole("button",{name:"Importar projetos"}).click();
 await expect(page.locator(".profile-avatar img")).toHaveAttribute("src",avatar);
 await page.getByRole("button",{name:"Blocos",exact:true}).click();await expect(page.locator(".repo-list")).toHaveClass(/repo-view-grid/);
 await page.getByRole("button",{name:"Detalhes",exact:true}).click();await expect(page.locator(".repo-technical")).toHaveCount(2);await expect(page.locator(".repo-technical").first()).toContainText("1 MB");
 await page.getByLabel("Linguagem principal").selectOption("Java");await expect(page.locator(".repo")).toHaveCount(1);await page.getByRole("button",{name:"Limpar seleção"}).click();await page.getByRole("button",{name:"Selecionar todos visíveis"}).click();await expect(page.locator(".selection-summary")).toContainText("1 selecionados");
 await page.getByLabel("Linguagem principal").selectOption("");await page.getByRole("button",{name:"Selecionar todos visíveis"}).click();await page.getByRole("button",{name:"Lista compacta",exact:true}).click();await expect(page.locator(".repo-list")).toHaveClass(/repo-view-list/);
 await page.setViewportSize({width:390,height:844});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.getByRole("button",{name:"Analisar selecionados"}).click();await expect(page.locator(".repo-rate-notice")).toContainText("0 de 2 repositórios selecionados");await expect(page.locator(".proof-card")).toHaveCount(2);expect(scans).toBe(1);
});

test("Dossiês, simulação de entrevista e cinco modelos em desktop e celular",async({page})=>{
 await page.setViewportSize({width:1366,height:768});await page.route("**/api/profile?*",r=>r.fulfill({json:profile}));await page.route("**/api/scan?*",r=>{const item=repos.find(x=>x.name===new URL(r.request().url()).searchParams.get("repo"));return r.fulfill({json:{repo:item,commit:"a".repeat(40),warnings:[],evidence:[{skill:"Docker",kind:"file",detail:"Dockerfile presente",url:item.url+"/blob/"+"a".repeat(40)+"/Dockerfile"}]}});});
 await page.goto("/");await page.getByLabel("Perfil público do GitHub").fill("example");await page.getByRole("button",{name:"Importar projetos"}).click();await page.getByRole("button",{name:"Analisar selecionados"}).click();
 await expect(page.locator(".evidence-dossier")).toHaveCount(2);await page.getByLabel("Pilar técnico").selectOption("devops");await expect(page.locator(".evidence-dossier")).toHaveCount(2);await page.getByLabel("Buscar evidências").fill("inexistente");await expect(page.locator(".evidence-dossier")).toHaveCount(0);await page.getByRole("button",{name:"Limpar filtros"}).click();
 await page.getByRole("button",{name:"Preparar candidatura",exact:true}).click();await page.getByLabel("Tema da entrevista").selectOption("architecture");await page.getByLabel("Nível",{exact:true}).selectOption("mid");await page.getByRole("button",{name:"Iniciar simulação"}).click();await expect(page.locator(".practice-card")).toHaveCount(1);await page.getByRole("button",{name:"Revelar roteiro de resposta"}).click();await expect(page.getByText("Estrutura STAR",{exact:true})).toBeVisible();await page.getByLabel("Meu rascunho de resposta").fill("Minha contribuição");await page.getByRole("button",{name:"Marcar como praticada"}).click();await expect(page.locator(".practice-progress")).toContainText("1 de 2");await page.getByRole("button",{name:"Próxima"}).click();await page.getByRole("button",{name:"Anterior"}).click();await expect(page.getByLabel("Meu rascunho de resposta")).toHaveValue("Minha contribuição");
 await page.setViewportSize({width:390,height:844});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);await page.getByRole("button",{name:"Sair da simulação"}).click();
 await page.getByRole("navigation",{name:"Etapas do DevProof"}).getByRole("button",{name:"Currículo",exact:true}).click();await page.getByRole("navigation",{name:"Seções do currículo"}).getByRole("button",{name:"Design & Layout"}).click();
 for(const [name,id] of [["Clássico ATS-Friendly","classic"],["Engenharia Moderna","modern"],["Executivo Minimalista","compact"],["Tech Lead / Arquitetura","lead"],["Editorial Compacto","editorial"]]){await page.getByRole("button",{name:new RegExp(name)}).click();await expect(page.locator("#print-resume")).toHaveClass(new RegExp("template-"+id));}
 await page.getByRole("button",{name:/Tech Lead/}).click();await page.getByRole("button",{name:"Visualizar Folha"}).click();await expect(page.locator(".cv-lead-main")).toBeVisible();await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);await page.emulateMedia({media:"print"});await expect(page.locator(".cv-lead-main")).toBeVisible();const pdf=await page.pdf({preferCSSPageSize:true});expect(pdf.subarray(0,5).toString()).toBe("%PDF-");
});

test("Sistema visual e navegação principal preservam a folha e os controles",async({page})=>{
 await page.setViewportSize({width:1366,height:768});await page.goto("/");await page.getByRole("button",{name:"Experimentar sem GitHub"}).click();
 const nav=page.getByRole("navigation",{name:"Etapas do DevProof"});await expect(nav).toBeVisible();await expect(nav.getByRole("button",{name:"Currículo",exact:true})).toHaveAttribute("aria-current","step");
 await expect(page.locator(".app-root")).toHaveCSS("background-color","rgb(248, 250, 252)");await expect(page.locator(".profile-initial")).toHaveCSS("width","40px");
 await expect(page.locator(".cv-studio .editor")).toHaveCSS("width","420px");await expect(page.locator(".cv-studio .editor")).toHaveCSS("overflow-y","auto");
 await expect(page.locator(".cv-page-viewport")).toHaveCSS("background-color","rgb(255, 255, 255)");
 await page.setViewportSize({width:390,height:844});await expect(nav).toBeVisible();await expect(page.locator(".editor")).toBeVisible();await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.getByRole("button",{name:"Visualizar Folha",exact:true}).click();await expect(page.locator("#print-resume")).toBeVisible();await page.emulateMedia({media:"print"});await expect(nav).toBeHidden();await expect(page.locator("#print-resume")).toBeVisible();
});

test("Filtros sem overflow, evidências em linhas e editor compacto",async({page})=>{
 await page.setViewportSize({width:1366,height:768});await page.route("**/api/profile?*",r=>r.fulfill({json:profile}));await page.route("**/api/scan?*",r=>{const item=repos.find(x=>x.name===new URL(r.request().url()).searchParams.get("repo"));return r.fulfill({json:{repo:item,commit:"a".repeat(40),warnings:[],evidence:[{skill:"Docker",kind:"file",detail:"Dockerfile presente",url:item.url+"/blob/"+"a".repeat(40)+"/Dockerfile"}]}});});
 await page.goto("/");await expect(page.getByLabel("Perfil público do GitHub")).toHaveCSS("height","44px");const imported=page.waitForRequest(r=>r.url().includes("/api/profile?")&&new URL(r.url()).searchParams.get("username")==="pethersonzada");await page.getByRole("button",{name:"@pethersonzada",exact:true}).click();await imported;
 await expect(page.locator(".repo-status[data-state=pending]")).toHaveCount(2);const search=page.getByLabel("Filtrar repositórios");await expect(search).toHaveCSS("border-top-width","0px");await expect(page.locator(".repo-filter-row .search-field")).toHaveCSS("height","40px");
 for(const width of [1366,390]){await page.setViewportSize({width,height:768});await expect.poll(()=>page.evaluate(()=>{const row=document.querySelector(".repo-filter-row").getBoundingClientRect();return [...document.querySelectorAll(".repo-filter-row>.search-field,.repo-filter-row>.repo-language-filter,.repo-filter-row>.repo-view-switch")].every(el=>{const box=el.getBoundingClientRect();return box.left>=row.left-1&&box.right<=row.right+1;});})).toBe(true);await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);}
 await page.getByRole("button",{name:"Analisar selecionados"}).click();await expect(page.locator(".evidence-file-path")).toHaveCount(2);await page.context().grantPermissions(["clipboard-read","clipboard-write"]);await page.getByRole("button",{name:"Copiar resumo técnico"}).first().click();await expect(page.locator(".toast")).toContainText("Resumo técnico copiado");await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toContain("Dockerfile presente");await expect(page.locator(".evidence-category").first()).toHaveCSS("border-top-width","0px");await expect(page.locator(".evidence-dossier .proof-repo h4")).toHaveCount(0);
 await page.getByRole("button",{name:"Preparar candidatura",exact:true}).click();const cards=page.locator(".practice-card");await expect(cards.first()).toBeVisible();await expect(page.locator(".practice-card textarea")).toHaveCount(0);
 await cards.first().getByRole("button",{name:"Praticar / Responder"}).click();await expect(page.locator(".practice-card textarea")).toHaveCount(1);await cards.first().getByLabel("Meu rascunho de resposta").fill("Rascunho preservado");await cards.first().getByRole("button",{name:"Recolher resposta"}).click();await expect(page.locator(".practice-card textarea")).toHaveCount(0);await cards.first().getByRole("button",{name:"Praticar / Responder"}).click();await expect(cards.first().getByLabel("Meu rascunho de resposta")).toHaveValue("Rascunho preservado");
 await cards.first().getByRole("button",{name:"Revelar roteiro de resposta"}).click();await expect(cards.first().getByText("Estrutura STAR",{exact:true})).toBeVisible();await page.getByRole("button",{name:"Iniciar simulação"}).click();await expect(cards).toHaveCount(1);await page.locator(".practice-navigation button").first().focus();await page.keyboard.press("ArrowRight");await expect(page.locator(".practice-navigation")).toContainText("Pergunta 2");await page.keyboard.press("ArrowLeft");await expect(page.locator(".practice-navigation")).toContainText("Pergunta 1");await cards.first().getByRole("button",{name:"Marcar como praticada"}).click();await expect(page.locator(".toast")).toContainText("Pergunta marcada como dominada");
 await page.getByRole("navigation",{name:"Etapas do DevProof"}).getByRole("button",{name:"Currículo",exact:true}).click();const nav=page.getByRole("navigation",{name:"Seções do currículo"});
 for(const width of [390,1366]){await page.setViewportSize({width,height:768});await expect(nav).toHaveCSS("height","36px");await expect.poll(()=>nav.locator("button").evaluateAll(buttons=>new Set(buttons.map(b=>Math.round(b.getBoundingClientRect().top))).size)).toBe(1);await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);}
});

test("Workspace plano, navegação exclusiva e comandos da folha",async({page})=>{
 await page.setViewportSize({width:1366,height:768});await page.goto("/");await page.getByRole("button",{name:"Experimentar sem GitHub"}).click();const nav=page.getByRole("navigation",{name:"Etapas do DevProof"});
 await expect(page.locator(".top-inner")).toHaveCSS("height","56px");await expect(page.locator(".profile-initial")).toHaveCSS("width","40px");await expect(page.locator(".session-tools")).toBeHidden();
 await expect(page.locator(".workspace-content>.panel")).toHaveCount(1);await expect(page.getByLabel("Modelo da folha")).toHaveValue("classic");const zoom=page.getByLabel("Zoom da folha");const stage=page.locator(".cv-page-stage");const full=await stage.evaluate(el=>Number(el.style.zoom));await zoom.selectOption("75");await expect(zoom).toHaveValue("75");await expect.poll(()=>stage.evaluate(el=>Number(el.style.zoom))).toBeLessThan(full);await zoom.selectOption("90");await expect.poll(()=>stage.evaluate(el=>Number(el.style.zoom))).toBeGreaterThan(full*.75);await zoom.selectOption("100");await expect.poll(()=>stage.evaluate(el=>Number(el.style.zoom))).toBeCloseTo(full,2);await page.getByLabel("Modelo da folha").selectOption("lead");await expect(page.locator("#print-resume")).toHaveClass(/template-lead/);await page.getByLabel("Idioma do currículo").selectOption("en");await expect(page.locator("#print-resume")).toHaveAttribute("lang","en");
 await nav.getByRole("button",{name:"Vaga e entrevista"}).click();await expect(page.locator(".job-comparison-content")).toBeHidden();await expect(page.locator(".practice-card textarea")).toHaveCount(0);await expect(page.locator(".resume-panel")).toHaveCount(0);
 for(const width of [1366,390]){await page.setViewportSize({width,height:768});await expect(nav).toBeVisible();await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);}
});
