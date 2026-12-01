import { scanRepo, apiFailure, ApiError } from "../../../lib/github";
import { scanQuery } from "../../../lib/query-gate";
import { username,repoName } from "../../../lib/engine";
export const runtime="nodejs";
export async function GET(request:Request){
  const q=new URL(request.url).searchParams;
  try{const owner=username(q.get("owner")||""),name=repoName(q.get("repo")||"");if(!owner||!name)throw new ApiError(400,"Repositório inválido.");const data=await scanQuery((owner+"/"+name).toLowerCase(),()=>scanRepo(owner,name),value=>!value.partial);return Response.json(data,{headers:{"Cache-Control":data.partial?"no-store":"private, max-age=60"}});}
  catch(e){return apiFailure(e);}
}
