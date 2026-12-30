const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const error=(error,status=400)=>json({ok:false,error},status);
const id=prefix=>prefix+crypto.randomUUID().replaceAll('-','').slice(0,16);
const route=v=>typeof v==='string' && /^\/[a-z0-9/-]*$/i.test(v)?v:'/';
export async function api(request,env){
 const url=new URL(request.url), path=url.pathname;
 if(path==='/api/pay/status')return json({ready:false,keysBound:false,mode:'setup',project:env.SHIPSITE_PROJECT_ID,products:[]});
 if(path==='/api/pay/plan')return json({plan:'free',tier:'free',active:false,plans:{free:{exports:'unlimited'}}});
 if(path.startsWith('/api/pay/'))return error('sales_closed',403);
 if(path==='/api/auth/me')return json({signedIn:false});
 if(path==='/api/auth/logout')return json({ok:true});
 if(path==='/api/auth/config')return json({configured:false,enabled:false,ready:false});
 if(path.startsWith('/api/auth/google/'))return error('api_key_missing',503);
 if(!['/api/_site/events','/api/_site/contact'].includes(path))return error('not_found',404);
 if(request.method!=='POST')return error('method_not_allowed',405);
 if(request.headers.get('Origin') && request.headers.get('Origin')!==url.origin)return error('invalid_origin',403);
 if(Number(request.headers.get('content-length'))>24000)return error('payload_too_large',413);
 const data=await request.json().catch(()=>null);
 if(!data||typeof data!=='object')return error('invalid_request');
 const now=new Date().toISOString();
 if(path==='/api/_site/contact'){
  const fields=data.payload||data.fields||data;
  const read=k=>typeof fields[k]==='string'?fields[k].trim():'';
  const name=read('name'),email=read('email'),subject=read('subject'),message=read('message');
  if(!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>254||!message||message.length>4000||subject.length>160||name.length>100)return error('invalid_contact');
  const payload=JSON.stringify({name,email,subject,message});
  await env.DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES(?,?,?,?)').bind(id('msg_'),route(data.path||'/contact/'),payload,now).run();
  return json({ok:true});
 }
 if(typeof data.name!=='string'||!/^[a-z][a-z0-9_]{1,39}$/.test(data.name)||/^(purchase|refund|checkout_started|checkout_completed)$/.test(data.name))return error('invalid_event');
 const props={};
 if(data.name==='page_view'&&data.props?.entrance===true)props.entrance=true;
 for(const [key,value] of Object.entries(data.props||{})){
  if(!/^(site_version_id|probe|retry|reason|error|where|tool|tool_id|capability|operation|status|count|format|duration_ms|method|source|result|action|placement|variant|experiment|utm_(source|medium|campaign|content))$/.test(key))continue;
  if(typeof value==='boolean'||typeof value==='number'||(typeof value==='string'&&/^[\w.:/ -]{1,120}$/.test(value)))props[key]=value;
 }
 if(request.headers.has('x-shipsite-probe')||request.headers.has('x-shipsite-qa-visit'))props.probe=1;
 await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind(id('evt_'),data.name,route(data.path),JSON.stringify(props),now,'').run();
 return json({ok:true});
}
