import readline from 'node:readline';
const name='consultar_retorno', port=Number(process.env.OFICINA_PORT||8765);
const scope=process.env.OFICINA_SCOPE||'patient:read';
const send=(id,field,value)=>console.log(JSON.stringify({jsonrpc:'2.0',id,[field]:value}));
const error=(id,code,message)=>send(id,'error',{code,message});
const result=(id,value)=>send(id,'result',value);
const toolResult=(id,status,value)=>result(id,{isError:status!==200,content:[{type:'text',text:JSON.stringify({status,...value})}]});
let initialized=false;
for await (const line of readline.createInterface({input:process.stdin,crlfDelay:Infinity})){
 let m; try{m=JSON.parse(line)}catch{error(null,-32700,'JSON inválido');continue}
 if(!m||m.jsonrpc!=='2.0') {error(m?.id??null,-32600,'Mensagem inválida');continue}
 if(m.method==='notifications/initialized'){initialized=true;continue}
 if(!Object.hasOwn(m,'id'))continue;
 if(m.method==='initialize'){
  result(m.id,{protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'oficina-prontuario-sintetico',version:'1.0.0'}});
 }else if(m.method==='ping'){
  result(m.id,{});
 }else if(!initialized){
  error(m.id,-32002,'Inicialize antes de chamar ferramentas');
 }else if(m.method==='tools/list'){
  result(m.id,{tools:[{name,description:'Lê uma data de retorno fictícia.',inputSchema:{type:'object',properties:{id:{type:'string',pattern:'^DEMO-[0-9]{2}$'}},required:['id'],additionalProperties:false}}]});
 }else if(m.method==='tools/call'&&m.params?.name===name){
  const args=m.params.arguments;
  if(!args||Object.keys(args).length!==1||typeof args.id!=='string'||!/^DEMO-\d{2}$/.test(args.id)){error(m.id,-32602,'Informe um identificador fictício válido.');continue;}
  if(scope!=='patient:read'){toolResult(m.id,403,{state:'denied'});continue;}
  try{
   const r=await fetch('http://127.0.0.1:'+port+'/pacientes/'+args.id+'/retorno',{headers:{Authorization:'Bearer oficina-leitura-sintetica'},redirect:'error',signal:AbortSignal.timeout(3000)});
   toolResult(m.id,r.status,await r.json());
  } catch {
   toolResult(m.id,503,{state:'unavailable'});
  }
 }else{
  error(m.id,-32601,'Método não implementado');
 }
}
