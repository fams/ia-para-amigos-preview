import http from 'node:http';
const {OFICINA_PORT='8765'}=process.env;
export const server=http.createServer((req,res)=>{
 const match=/^\/pacientes\/(DEMO-\d{2})\/retorno$/.exec(req.url||'');
 let status, body;
 if(req.method!=='GET'){status=405;body={state:'method_not_allowed'}}
 else if(req.headers.authorization!=='Bearer oficina-leitura-sintetica'){status=403;body={state:'denied'}}
 else if(!match||match[1]!=='DEMO-01'){status=404;body={state:'empty'}}
 else {status=200;body={state:'ok',field:'data_retorno',value:'2026-12-15',synthetic:true}}
 res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}).end(JSON.stringify(body));
});
server.listen(Number(OFICINA_PORT),'127.0.0.1',()=>console.log('Oficina: REST fictícia em http://127.0.0.1:'+server.address().port));
