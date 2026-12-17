// A single Host tool dispatch avoids sequential mutation calls across the PTC boundary.
import {waitForMedia} from "./wait.js";
const namePattern=/^(six-(?:redo-)?[a-f0-9]{14,16})-(front|back|top|bottom|left|right)$/;
export const sixName=id=>typeof id==="string" && namePattern.test(id);
export const sixFields={
 resolution:{type:"string",enum:["2K","4K"],description:"Six-direction images only. Default 2K. Set 4K only if explicitly requested."},
 sixViews:{type:"array",minItems:1,maxItems:6,description:"For Tripo image generate only. One parallel batch of up to six authorized views, each with its own six-…-direction ID, white guide first, and prompt. No outer n or requestId. Wait on unfinished IDs only.",items:{type:"object",additionalProperties:false,required:["requestId","size","prompt","images"],properties:{
  requestId:{type:"string"},size:{type:"string"},prompt:{type:"string"},images:{type:"array",minItems:1,maxItems:2,items:{type:"string"}}
 }}},
 dryRun:{type:"boolean",description:"Validate sixViews with no generation, no network, no job creation."}
};
export async function runSix(media,args,context){
 if(!context.sessionId||args.action!=="generate"||(args.kind??"image")!=="image"||!Array.isArray(args.sixViews)||!args.sixViews.length||args.sixViews.length>6)throw Error("六向仅支持一次提交 1–6 张独立图像");
 const allowed=new Set(["action","kind","provider","model","sixViews","resolution","dryRun"]);
 if(Object.keys(args).some(k=>!allowed.has(k))||!args.provider||(args.provider==="drock" && !media.providers().some(p=>p.id===args.provider && p.model==="nano-banana-3")))throw Error("六向需要已保存的 Banana 3 服务，不能混用单图参数");
 const resolution=args.resolution??"2K";if(!["2K","4K"].includes(resolution))throw Error("选择 2K 或 4K");
 const ids=new Set(),guides=new Set(),jobs=[];let group;
 for(const v of args.sixViews){
  const match=typeof v?.requestId==="string"&&namePattern.exec(v.requestId);
  if(!match||ids.has(v.requestId)||(group&&group!==match[1]))throw Error("请求编号须同批且方向唯一");
  group=match[1];ids.add(v.requestId);
  if(!Array.isArray(v.images)||v.images.length<1||v.images.length>2||v.images.some(p=>typeof p!=="string"||!p.trim())||guides.has(v.images[0]))throw Error("每面须用自己的白模");
  guides.add(v.images[0]);
  const a={action:"generate",kind:"image",provider:args.provider,model:args.model??"nano-banana-3",requestId:v.requestId,prompt:v.prompt,images:v.images,size:v.size,n:1,resolution};
  if(a.model!=="nano-banana-3")throw Error("六向接口仅处理 nano-banana-3");
  const stored=media.jobs.get(a.requestId);
  if(stored&&stored.sessionId!==context.sessionId)throw Error("任务属于另一个会话");
  jobs.push({direction:match[2],a});
 }
 // Validate every reference and protocol before any POST. Never store or echo payloads.
 const preview=await Promise.all(jobs.map(async({direction,a})=>{
  const {prepared}=await media.payload(a,context.signal);
  const actual=prepared?.body.image_size??prepared?.body.generationConfig?.imageConfig?.imageSize;
  if(actual!==resolution)throw Error("该接口无法传递指定六向分辨率，未提交");
  return {direction,requestId:a.requestId,resolution:actual,known:!!media.jobs.get(a.requestId)};
 }));
 if(args.dryRun===true)return {dryRun:true,submitted:0,parallel:preview.length,views:preview};
 const results=await Promise.allSettled(jobs.map(async({a})=>{
  let job=await media.execute(a,context);
  return waitForMedia(job,()=>media.execute({action:"status",requestId:a.requestId},context),{signal:context.signal});
 }));
 const views=results.map((entry,i)=>{
  const item=preview[i];
  if(entry.status==="rejected")return {...item,status:"check-original",error:String(entry.reason?.message??"核对原任务").slice(0,280)};
  const job=entry.value;return {...item,status:job.status,model:job.model,files:job.files??[],...(job.error?{error:job.error}:{})};
 });
 return {views,files:views.flatMap(x=>x.files??[]),completed:views.filter(x=>x.status==="completed").length,total:views.length};
}
