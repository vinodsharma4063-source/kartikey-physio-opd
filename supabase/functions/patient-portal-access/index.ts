import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.0";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
async function hash(value:string){const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return Array.from(new Uint8Array(d)).map(b=>b.toString(16).padStart(2,"0")).join("");}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({ok:false,message:"Method not allowed"},405);
 try{
  const body=await req.json(),token=typeof body.token==="string"?body.token:"",pin=typeof body.pin==="string"?body.pin:"",deviceHash=typeof body.deviceHash==="string"?body.deviceHash:"";
  if(!/^[A-Za-z0-9_-]{32,64}$/.test(token)||!/^[0-9]{6}$/.test(pin)||!/^[a-f0-9]{64}$/.test(deviceHash))return json({ok:false,message:"लिंक, PIN या डिवाइस जानकारी मान्य नहीं है।"},400);
  const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key)return json({ok:false,message:"Portal service configuration missing."},503);
  const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const [tokenHash,pinHash]=await Promise.all([hash(token),hash(pin)]);
  const {data,error}=await admin.rpc("redeem_patient_portal_access",{p_token_hash:tokenHash,p_otp_hash:pinHash,p_device_hash:deviceHash,p_user_agent:String(body.userAgent??"").slice(0,300)});
  if(error)return json({ok:false,message:"Portal verification सेवा उपलब्ध नहीं है।"},503);
  const result=data as {ok?:boolean;message?:string;patient?:unknown;exercises?:Array<Record<string,unknown>>};
  if(!result?.ok)return json({ok:false,message:result?.message??"Access denied."},403);
  const exercises=await Promise.all((result.exercises??[]).map(async e=>{
   const path=typeof e.media_path==="string"?e.media_path:"";let media_url:string|null=null;
   if(path.startsWith("exercises/")&&!path.includes("..")){const {data:signed}=await admin.storage.from("rehab-media").createSignedUrl(path,120);media_url=signed?.signedUrl??null;}
   const {media_path:_privatePath,...safe}=e;return {...safe,media_url};
  }));
  return json({ok:true,patient:result.patient,exercises,mediaExpiresInSeconds:120});
 }catch{return json({ok:false,message:"Request process नहीं हो सकी।"},400);}
});