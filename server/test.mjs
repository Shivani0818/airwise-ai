import {createServer} from './index.mjs';
import assert from 'node:assert/strict';
const server=createServer({key:'test',fetcher:async (url,options)=>{assert.equal(options.headers['x-goog-api-key'],'test');return new Response(JSON.stringify({candidates:[{content:{parts:[{text:'Mock guidance'}]}}]}));}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try {for(const route of ['chat','family-routine','community-plan']) {const r=await fetch(`http://127.0.0.1:${server.address().port}/api/gemini/${route}`,{method:'POST',body:JSON.stringify({context:{city:'Delhi'}})});assert.equal(r.status,200);assert.equal((await r.json()).reply,'Mock guidance');} console.log('Three mocked endpoint tests passed');} finally {server.close();}
