import {getStore} from '../lib/waris-store.mjs'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
function attach(server){
  server.middlewares.use('/api/waris-catalog',async (req,res)=>{
    res.setHeader('Content-Type','application/json')
    res.setHeader('Cache-Control','no-store')
    try { res.end(JSON.stringify(await getStore())) }
    catch {res.statusCode=503;res.end('{"error":"Store unavailable"}')}
  })
}
export default {
  publicDir:root+'public',
  resolve:{dedupe:['react','react-dom']},
  server:{fs:{allow:[root]}},
  plugins:[{name:'waris-store',configureServer:attach,configurePreviewServer:attach}],
}
