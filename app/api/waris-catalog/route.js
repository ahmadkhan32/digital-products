import { getStore } from '../../../lib/waris-store.mjs'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const headers = {'Cache-Control':'no-store'}
export async function GET() {
  try {
    return Response.json(await getStore(), {headers})
  } catch {
    return Response.json({error:'Store unavailable'}, {status:503,headers})
  }
}
