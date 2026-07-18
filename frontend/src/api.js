const base=import.meta.env.VITE_API_BASE||'';
export class ApiClientError extends Error{constructor(message,status,code,details){super(message);this.status=status;this.code=code;this.details=details}}
export async function api(path,{token,method='GET',body,signal}={}){
 const response=await fetch(`${base}${path}`,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:body?JSON.stringify(body):undefined,signal});
 const payload=await response.json().catch(()=>({}));
 if(!response.ok)throw new ApiClientError(payload?.error?.message||'No fue posible completar la operación.',response.status,payload?.error?.code,payload?.error?.details);
 return payload;
}
