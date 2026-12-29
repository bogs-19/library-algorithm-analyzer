import { execFile } from 'node:child_process'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { createReadStream, createWriteStream } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'
import { extract } from 'tar'

const execute = promisify(execFile)
const runtime = join(process.cwd(), 'runtime')
let ready

async function unpack() {
  const cwd = await mkdtemp(join(tmpdir(), 'algolib-'))
  const parts = (await readdir(runtime)).filter(name => name.startsWith('jre.part-')).sort()
  async function* chunks() {
    for (const part of parts) yield* createReadStream(join(runtime, part))
  }
  const file = join(cwd, 'jre.tar.gz')
  await pipeline(chunks(), createWriteStream(file))
  await extract({ cwd, file, strip: 1 })
  return join(cwd, 'bin', 'java')
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.writeHead(405).end('{"error":"Gunakan POST"}')
    return
  }
  const limits = new URL(req.url, 'http://localhost').searchParams.getAll('limit')
  if (limits.length !== 1 || !['1000', '5000', '10000'].includes(limits[0])) {
    res.writeHead(400).end('{"error":"Ukuran data tidak valid"}')
    return
  }
  try {
    ready ??= unpack().catch(error => {
      ready = undefined
      throw error
    })
    const { stdout } = await execute(await ready, [
      '-Xmx48m', '-XX:ActiveProcessorCount=1', '-cp', runtime, 'DashboardApi', limits[0],
    ], { timeout: 20000, env: { LANG: 'C.UTF-8' } })
    res.end(stdout)
  } catch (error) {
    console.error('Java analysis failed', error.code)
    res.writeHead(500).end('{"error":"Analisis gagal"}')
  }
}
