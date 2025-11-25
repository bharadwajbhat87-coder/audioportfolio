import { NextResponse } from 'next/server'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'

const uploadRoot = path.join(process.cwd(), 'public', 'uploads')

async function saveFile(file: File, folder: 'audio' | 'covers') {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const hash = crypto.randomBytes(6).toString('hex')
  const ext = path.extname(file.name) || (folder === 'audio' ? '.mp3' : '.png')
  const fileName = `${Date.now()}-${hash}${ext}`
  const targetDir = path.join(uploadRoot, folder)
  await mkdir(targetDir, { recursive: true })
  const filePath = path.join(targetDir, fileName)
  await writeFile(filePath, buffer)
  const publicPath = path.posix.join('/uploads', folder, fileName)
  return publicPath
}

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const audio = formData.get('audio')
    if (!audio || !(audio instanceof File)) {
      return NextResponse.json({ error: 'Audio file is required' }, { status: 400 })
    }

    const cover = formData.get('cover')

    const audioUrl = await saveFile(audio, 'audio')
    const coverUrl = cover && cover instanceof File ? await saveFile(cover, 'covers') : null

    return NextResponse.json({ audioUrl, coverUrl })
  } catch (error) {
    console.error('Upload error', error)
    return NextResponse.json({ error: 'Failed to process upload' }, { status: 500 })
  }
}


