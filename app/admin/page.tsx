'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, UploadCloud } from 'lucide-react'

interface CustomAlbum {
  id: number
  title: string
  artist: string
  year: string
  genre: string
  tracks: number
  duration: string
  cover: string
  coverImage?: string
  previewUrl: string
}

type FormState = {
  title: string
  artist: string
  year: string
  genre: string
  tracks: number
  duration: string
  cover: string
}

const gradientOptions = [
  { value: 'gradient-1', label: 'Cyan / Magenta' },
  { value: 'gradient-2', label: 'Deep Teal' },
  { value: 'gradient-3', label: 'Magenta / Sunset' },
  { value: 'gradient-4', label: 'Sunset / Magenta' },
  { value: 'gradient-5', label: 'Teal / Gold' },
  { value: 'gradient-6', label: 'Midnight Violet' },
]

export default function AdminPage() {
  const [albums, setAlbums] = useState<CustomAlbum[]>([])
  const [form, setForm] = useState<FormState>({
    title: '',
    artist: '',
    year: '',
    genre: '',
    tracks: 8,
    duration: '35:00',
    cover: 'gradient-1',
  })
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const adminCode = process.env.NEXT_PUBLIC_ADMIN_CODE || 'cassette-admin'
  const [authorized, setAuthorized] = useState(false)
  const [codeInput, setCodeInput] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (localStorage.getItem('adminAuthorized') === 'true') {
      setAuthorized(true)
    }
  }, [])

  useEffect(() => {
    if (!authorized) return
    if (typeof window === 'undefined') return
    const stored = localStorage.getItem('customAlbums')
    if (stored) {
      setAlbums(JSON.parse(stored))
    }
  }, [authorized])

  const persist = (next: CustomAlbum[]) => {
    setAlbums(next)
    localStorage.setItem('customAlbums', JSON.stringify(next))
    window.dispatchEvent(new Event('custom-albums-updated'))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!audioFile) {
      setUploadError('Please upload an audio file.')
      return
    }

    setIsSaving(true)
    try {
      setUploadError(null)
      const uploadForm = new FormData()
      uploadForm.append('audio', audioFile)
      if (coverFile) {
        uploadForm.append('cover', coverFile)
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadForm,
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      const newAlbum: CustomAlbum = {
        id: Date.now(),
        title: form.title,
        artist: form.artist,
        year: form.year,
        genre: form.genre,
        tracks: form.tracks,
        duration: form.duration,
        cover: form.cover,
        coverImage: data.coverUrl || undefined,
        previewUrl: data.audioUrl,
      }

      const next = [...albums, newAlbum]
      persist(next)
      setForm({
        title: '',
        artist: '',
        year: '',
        genre: '',
        tracks: 8,
        duration: '35:00',
        cover: form.cover,
      })
      setCoverFile(null)
      setAudioFile(null)
    } catch (error) {
      console.error('Upload failed', error)
      setUploadError(
        error instanceof Error ? error.message : 'Unable to process files. Please try again.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = (id: number) => {
    const next = albums.filter((album) => album.id !== id)
    persist(next)
  }

  return (
    <section className="min-h-screen py-20 px-6 bg-[#040507]">
      <div className="container mx-auto max-w-5xl">
        {!authorized ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-3xl p-10 border border-white/10 max-w-xl mx-auto text-center"
          >
            <h1 className="text-3xl font-semibold gradient-text mb-4">Admin Unlock</h1>
            <p className="text-white/70 mb-6">
              Enter your private tape room code to manage releases. This gate helps prevent anyone
              else from modifying the catalog on this device.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (codeInput === adminCode) {
                  setAuthorized(true)
                  localStorage.setItem('adminAuthorized', 'true')
                  setAuthError(null)
                } else {
                  setAuthError('Incorrect code. Try again.')
                }
              }}
              className="space-y-4"
            >
              <input
                type="password"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400 text-center tracking-[0.4em]"
                placeholder="••••••"
              />
              {authError && <p className="text-red-300 text-sm">{authError}</p>}
              <motion.button
                type="submit"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full py-3 rounded-2xl bg-primary-500 hover:bg-primary-400 font-semibold"
              >
                Unlock Console
              </motion.button>
            </form>
          </motion.div>
        ) : (
          <>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs uppercase tracking-[0.5em] text-white/60 mb-4">
            Cassette Control
          </p>
          <h1 className="text-4xl md:text-5xl font-semibold gradient-text mb-4">
            Admin: Music & Cover Manager
          </h1>
          <p className="text-white/70 max-w-2xl">
            Add new releases, upload cover imagery, and paste preview links. Entries are stored
            locally so you can stage new drops before publishing them to the main site.
          </p>
        </motion.div>

        <div className="mt-12 grid lg:grid-cols-[0.6fr_0.4fr] gap-10">
          <motion.form
            onSubmit={handleSubmit}
            className="glass rounded-3xl p-8 border border-white/10 space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary-300" />
              Create Album
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <label className="space-y-2 text-sm">
                <span className="text-white/70 uppercase tracking-[0.3em]">Title</span>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400"
                  placeholder="Album title"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span className="text-white/70 uppercase tracking-[0.3em]">Artist</span>
                <input
                  type="text"
                  required
                  value={form.artist}
                  onChange={(e) => setForm({ ...form, artist: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400"
                  placeholder="Artist name"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span className="text-white/70 uppercase tracking-[0.3em]">Year</span>
                <input
                  type="text"
                  required
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400"
                  placeholder="2025"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span className="text-white/70 uppercase tracking-[0.3em]">Genre</span>
                <input
                  type="text"
                  required
                  value={form.genre}
                  onChange={(e) => setForm({ ...form, genre: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400"
                  placeholder="Synthwave / Ambient"
                />
              </label>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <label className="space-y-2 text-sm">
                <span className="text-white/70 uppercase tracking-[0.3em]">Tracks</span>
                <input
                  type="number"
                  min={1}
                  value={form.tracks}
                  onChange={(e) => setForm({ ...form, tracks: Number(e.target.value) })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span className="text-white/70 uppercase tracking-[0.3em]">Duration</span>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span className="text-white/70 uppercase tracking-[0.3em]">Gradient</span>
                <select
                  value={form.cover}
                  onChange={(e) => setForm({ ...form, cover: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400"
                >
                  {gradientOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <label className="space-y-2 text-sm">
                <span className="text-white/70 uppercase tracking-[0.3em]">Cover Image Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400"
                />
                {coverFile && <p className="text-xs text-white/60">{coverFile.name}</p>}
              </label>
              <label className="space-y-2 text-sm">
                <span className="text-white/70 uppercase tracking-[0.3em]">Audio Upload</span>
                <input
                  type="file"
                  accept="audio/*"
                  required
                  onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-400"
                />
                {audioFile && <p className="text-xs text-white/60">{audioFile.name}</p>}
              </label>
            </div>

            {uploadError && <p className="text-sm text-red-300">{uploadError}</p>}

            <motion.button
              type="submit"
              whileHover={{ scale: isSaving ? 1 : 1.03 }}
              whileTap={{ scale: isSaving ? 1 : 0.97 }}
              disabled={isSaving}
              className={`w-full py-4 rounded-2xl text-white font-semibold flex items-center justify-center gap-2 shadow-[0_15px_45px_rgba(0,160,190,0.3)] ${
                isSaving ? 'bg-primary-800 cursor-not-allowed' : 'bg-primary-500 hover:bg-primary-400'
              }`}
            >
              <UploadCloud className="w-5 h-5" />
              {isSaving ? 'Saving...' : 'Save to Library'}
            </motion.button>
          </motion.form>

          <div className="space-y-6">
            <div className="glass rounded-3xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold mb-4">Live Preview</h3>
              {coverFile ? (
                <div
                  className="w-full aspect-square rounded-2xl bg-cover bg-center"
                  style={{ backgroundImage: `url(${URL.createObjectURL(coverFile)})` }}
                />
              ) : (
                <div className="w-full aspect-square rounded-2xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white/40 text-2xl font-bold">
                  {form.title ? form.title.charAt(0) : 'A'}
                </div>
              )}
              <div className="mt-4 text-sm text-white/70">
                <p>{form.title || 'Untitled Tape'}</p>
                <p>{form.artist || 'Unknown Artist'}</p>
              </div>
            </div>

            <div className="glass rounded-3xl p-6 border border-white/10 space-y-4 max-h-[420px] overflow-y-auto">
              <h3 className="text-lg font-semibold">Draft Releases</h3>
              {albums.length === 0 && (
                <p className="text-white/60 text-sm">No custom entries yet. Add one above.</p>
              )}
              {albums.map((album) => (
                <div
                  key={album.id}
                  className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/5 border border-white/10"
                >
                  <div>
                    <p className="font-semibold">{album.title}</p>
                    <p className="text-white/60 text-sm">{album.artist}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(album.id)}
                    className="text-white/50 hover:text-red-400"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
          </>
        )}
      </div>
    </section>
  )
}

