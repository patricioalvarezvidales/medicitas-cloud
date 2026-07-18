const base=process.env.BASE_URL||'http://localhost:8080';
const concurrency=Number(process.env.CONCURRENCY||10),iterations=Number(process.env.ITERATIONS||50);
const login=await fetch(`${base}/api/auth/login`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'admin@medicitas.local',password:'Demo123!'})});
if(!login.ok)throw new Error('No fue posible iniciar sesión');const{token}=await login.json();
let ok=0,fail=0;const started=Date.now();
await Promise.all(Array.from({length:concurrency},async()=>{for(let i=0;i<iterations;i++){const r=await fetch(`${base}/api/appointments`,{headers:{authorization:`Bearer ${token}`}});r.ok?ok++:fail++}}));
console.log({ok,fail,seconds:(Date.now()-started)/1000,requestsPerSecond:ok/((Date.now()-started)/1000)});
