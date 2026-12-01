import { importProfile, apiFailure, ApiError } from "../../../lib/github";
import { profileQuery } from "../../../lib/query-gate";
import { username } from "../../../lib/engine";
export const runtime="nodejs";
export async function GET(request:Request){
  try {const login=username(new URL(request.url).searchParams.get("username")||"");if(!login)throw new ApiError(400,"Informe um usuário válido do GitHub.");const data=await profileQuery(login.toLowerCase(),()=>importProfile(login),value=>!value.rateLimited);return Response.json(data,{headers:{"Cache-Control":data.rateLimited?"no-store":"private, max-age=60"}});}
  catch(e){return apiFailure(e);}
}
