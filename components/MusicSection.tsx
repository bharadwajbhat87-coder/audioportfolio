'use client'

import { motion } from 'framer-motion'
import { Play, Pause, Heart, Share2, Download } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface Album {
  id: number
  title: string
  artist: string
  year: string
  genre: string
  cover: string
  tracks: number
  duration: string
  previewUrl: string
  coverImage?: string
}

const baseAlbums: Album[] = []

const gradientClasses = {
  'gradient-1': 'from-primary-400 to-accent-400',
  'gradient-2': 'from-primary-500 to-primary-200',
  'gradient-3': 'from-accent-500 to-sunset-400',
  'gradient-4': 'from-sunset-500 to-accent-400',
  'gradient-5': 'from-primary-300 to-sunset-300',
  'gradient-6': 'from-primary-700 to-accent-500',
}

export default function MusicSection() {
  const [hoveredAlbum, setHoveredAlbum] = useState<number | null>(null)
  const [playingAlbumId, setPlayingAlbumId] = useState<number | null>(null)
  const [customAlbums, setCustomAlbums] = useState<Album[]>([])
  const [selectedAlbums, setSelectedAlbums] = useState<Set<number>>(new Set())
  const [likedAlbumId, setLikedAlbumId] = useState<number | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const audio = new Audio()
    audio.volume = 0.7
    audioRef.current = audio

    return () => {
      audio.pause()
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const loadCustomAlbums = () => {
      try {
        const stored = localStorage.getItem('customAlbums')
        if (stored) {
          const parsed = JSON.parse(stored)
          setCustomAlbums(parsed)
        } else {
          setCustomAlbums([])
        }
      } catch (error) {
        console.error('Unable to load custom albums', error)
      }
    }

    loadCustomAlbums()
    window.addEventListener('custom-albums-updated', loadCustomAlbums)
    return () => window.removeEventListener('custom-albums-updated', loadCustomAlbums)
  }, [])

  const persistCustomAlbums = (next: Album[]) => {
    setCustomAlbums(next)
    if (typeof window !== 'undefined') {
      localStorage.setItem('customAlbums', JSON.stringify(next))
      window.dispatchEvent(new Event('custom-albums-updated'))
    }
  }

  const albums = [...baseAlbums, ...customAlbums]

  const handleAlbumPlay = async (album: Album) => {
    const audio = audioRef.current
    if (!audio) return

    if (playingAlbumId === album.id) {
      audio.pause()
      setPlayingAlbumId(null)
      return
    }

    try {
      audio.src = album.previewUrl
      audio.currentTime = 0
      await audio.play()
      setPlayingAlbumId(album.id)
    } catch (error) {
      console.error('Unable to play album preview', error)
    }
  }

  const handleToggleSelection = (albumId: number) => {
    setSelectedAlbums((prev) => {
      const next = new Set(prev)
      if (next.has(albumId)) {
        next.delete(albumId)
      } else {
        next.add(albumId)
      }
      return next
    })
  }

  const handleRemoveSelected = () => {
    if (selectedAlbums.size === 0) return
    const ids = new Set(selectedAlbums)
    const next = customAlbums.filter((album) => !ids.has(album.id))
    persistCustomAlbums(next)
    setSelectedAlbums(new Set())
  }

  const handleHeartClick = (album: Album) => {
    setLikedAlbumId(album.id)
  }

  const handleShareAlbum = async (album: Album) => {
    const shareData = {
      title: album.title,
      text: `Listen to ${album.title} by ${album.artist}`,
      url: album.previewUrl,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (error) {
        console.error('Share failed', error)
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(album.previewUrl)
        alert('Link copied to clipboard!')
      } catch (error) {
        console.error('Copy failed', error)
      }
    }
  }

  const handleDownloadAlbum = (album: Album) => {
    const link = document.createElement('a')
    link.href = album.previewUrl
    link.download = `${album.title}.mp3`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section id="music" className="py-20 px-6 relative">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-4 gradient-text">My Music</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Explore my collection of albums and singles
          </p>
        </motion.div>

        {customAlbums.length > 0 && (
          <div className="glass rounded-3xl p-6 mb-12 border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <h3 className="text-lg font-semibold">Manage Your Library</h3>
              <button
                onClick={handleRemoveSelected}
                disabled={selectedAlbums.size === 0}
                className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  selectedAlbums.size === 0
                    ? 'bg-white/10 text-white/40 cursor-not-allowed'
                    : 'bg-accent-500 text-white hover:bg-accent-400'
                }`}
              >
                Remove Selected ({selectedAlbums.size})
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              {customAlbums.map((album) => (
                <label
                  key={album.id}
                  className={`px-4 py-2 rounded-full border text-sm flex items-center gap-2 ${
                    selectedAlbums.has(album.id) ? 'border-accent-400 text-accent-200' : 'border-white/10 text-white/70'
                  }`}
                >
                  <input
                    type="checkbox"
                    className="accent-accent-400"
                    checked={selectedAlbums.has(album.id)}
                    onChange={() => handleToggleSelection(album.id)}
                  />
                  {album.title}
                </label>
              ))}
            </div>
          </div>
        )}

        {albums.length === 0 ? (
          <p className="text-center text-white/60">No releases yet. Add one in the admin console.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {albums.map((album, index) => (
            <motion.div
              key={album.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              onHoverStart={() => setHoveredAlbum(album.id)}
              onHoverEnd={() => setHoveredAlbum(null)}
              className="glass rounded-2xl overflow-hidden group cursor-pointer"
            >
              <div className="relative aspect-square overflow-hidden">
                {album.coverImage ? (
                  <div
                    className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundImage: `url(${album.coverImage})` }}
                  />
                ) : (
                  <div
                    className={`w-full h-full bg-gradient-to-br ${
                      gradientClasses[album.cover as keyof typeof gradientClasses] ??
                      gradientClasses['gradient-1']
                    } flex items-center justify-center transition-transform duration-500 group-hover:scale-110`}
                  >
                    <motion.div
                      animate={{
                        rotate: hoveredAlbum === album.id ? 360 : 0,
                        scale: hoveredAlbum === album.id ? 1.2 : 1,
                      }}
                      transition={{ duration: 0.5 }}
                      className="text-6xl font-bold text-white opacity-30"
                    >
                      {album.title.charAt(0)}
                    </motion.div>
                  </div>
                )}
                
                {/* Overlay on hover */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: hoveredAlbum === album.id ? 1 : 0 }}
                  className="absolute inset-0 bg-black/60 flex items-center justify-center gap-4"
                >
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-16 h-16 rounded-full bg-primary-500 flex items-center justify-center"
                  >
                    <Play className="w-8 h-8 text-white ml-1" />
                  </motion.button>
                </motion.div>
              </div>

              <div className="p-6">
                <h3 className="text-2xl font-bold mb-2">{album.title}</h3>
                <p className="text-gray-400 mb-4">{album.artist} • {album.year}</p>
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{album.genre}</span>
                  <span>{album.tracks} tracks • {album.duration}</span>
                </div>

                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleAlbumPlay(album)}
                    className={`flex-1 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 ${
                      playingAlbumId === album.id
                        ? 'bg-white text-black'
                        : 'bg-primary-500 hover:bg-primary-600'
                    }`}
                  >
                    {playingAlbumId === album.id ? (
                      <>
                        <Pause className="w-4 h-4" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Play
                      </>
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleHeartClick(album)}
                    className={`p-2 glass rounded-lg hover:bg-white/10 relative ${
                      likedAlbumId === album.id ? 'text-accent-300' : ''
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${likedAlbumId === album.id ? 'fill-current' : ''}`} />
                    {likedAlbumId === album.id && (
                      <motion.span
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1.2, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="absolute -top-2 -right-2 w-3 h-3 rounded-full bg-accent-400"
                      />
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleShareAlbum(album)}
                    className="p-2 glass rounded-lg hover:bg-white/10"
                  >
                    <Share2 className="w-5 h-5" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDownloadAlbum(album)}
                    className="p-2 glass rounded-lg hover:bg-white/10"
                  >
                    <Download className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        )}
      </div>
    </section>
  )
}

