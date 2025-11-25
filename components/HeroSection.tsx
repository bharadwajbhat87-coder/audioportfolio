'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, OrbitControls, Sparkles } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, Download, Share2, Volume2, Waves } from 'lucide-react'
import * as THREE from 'three'

type Track = {
  title: string
  url: string
  bpm?: number
}

function TapeReel({ position, isPlaying }: { position: [number, number, number]; isPlaying: boolean }) {
  const reelRef = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (!reelRef.current) return
    const speed = isPlaying ? 3.5 : 0.4
    reelRef.current.rotation.z += delta * speed
  })
  return (
    <mesh ref={reelRef} position={position}>
      <torusGeometry args={[0.55, 0.07, 16, 64]} />
      <meshStandardMaterial color="#ff6de2" emissive="#ff3cd6" emissiveIntensity={0.7} />
    </mesh>
  )
}

function CassetteShell({ isPlaying }: { isPlaying: boolean }) {
  const shellRef = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!shellRef.current) return
    shellRef.current.rotation.y = Math.sin(Date.now() * 0.0003) * 0.2
    shellRef.current.position.y = Math.sin(Date.now() * 0.001) * 0.1
  })

  return (
    <group ref={shellRef}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4, 2.5, 0.3]} />
        <meshStandardMaterial color="#001921" metalness={0.2} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.18]}>
        <boxGeometry args={[3.8, 2.3, 0.05]} />
        <meshStandardMaterial color="#022e38" />
      </mesh>
      <mesh position={[0, -0.4, 0.2]}>
        <boxGeometry args={[3.2, 0.9, 0.05]} />
        <meshStandardMaterial color="#00f0ff" emissive="#00cbe0" emissiveIntensity={0.4} />
      </mesh>
      <TapeReel position={[-1, 0, 0.25]} isPlaying={isPlaying} />
      <TapeReel position={[1, 0, 0.25]} isPlaying={isPlaying} />
      <mesh position={[0, 0, 0.22]}>
        <boxGeometry args={[0.8, 1.5, 0.08]} />
        <meshStandardMaterial color="#10161f" />
      </mesh>
      {[-1, 1].map((x, idx) => (
        <mesh key={idx} position={[x * 1.6, 0.8, 0.15]}>
          <cylinderGeometry args={[0.12, 0.12, 0.4, 32]} />
          <meshStandardMaterial color="#ff9230" emissive="#ff7300" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </group>
  )
}

function CassetteScene({ isPlaying }: { isPlaying: boolean }) {
  return (
    <>
      <color attach="background" args={['#05060a']} />
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color="#ff6de2" />
      <pointLight position={[-5, -3, -5]} intensity={0.8} color="#00f0ff" />
      <Sparkles count={120} speed={0.7} opacity={0.6} color="#ff6de2" size={2} />
      <Float floatIntensity={1.5} rotationIntensity={0.4}>
        <CassetteShell isPlaying={isPlaying} />
      </Float>
      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.4} />
    </>
  )
}

export default function HeroSection() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [customTracks, setCustomTracks] = useState<Track[]>([])
  const [playbackError, setPlaybackError] = useState<string | null>(null)
  const [frequency, setFrequency] = useState(94.7)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const audio = new Audio()
    audio.crossOrigin = 'anonymous'
    audio.loop = true
    audio.volume = 0.65
    audioRef.current = audio

    return () => {
      audio.pause()
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const loadTracks = () => {
      try {
        const stored = localStorage.getItem('customAlbums')
        if (!stored) {
          setCustomTracks([])
          setCurrentTrack(null)
          if (audioRef.current) {
            audioRef.current.pause()
            setIsPlaying(false)
          }
          return
        }
        const parsed = JSON.parse(stored) as Array<{ title: string; previewUrl: string } & Record<string, any>>
        const tracks = parsed
          .filter((album) => album.previewUrl)
          .map((album) => ({
            title: album.title || 'Untitled',
            url: album.previewUrl,
            bpm: Number(album.bpm) || undefined,
          }))
        setCustomTracks(tracks)
        if (tracks.length > 0) {
          setCurrentTrack(tracks[tracks.length - 1])
        } else {
          setCurrentTrack(null)
          if (audioRef.current) {
            audioRef.current.pause()
            setIsPlaying(false)
          }
        }
      } catch (error) {
        console.error('Unable to load custom tracks', error)
      }
    }

    loadTracks()
    window.addEventListener('custom-albums-updated', loadTracks)
    return () => window.removeEventListener('custom-albums-updated', loadTracks)
  }, [])

  const handlePlayToggle = async () => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
      return
    }

    try {
      if (customTracks.length === 0) {
        setPlaybackError('Upload a track in the admin console to play on air.')
        return
      }
      const nextTrack = customTracks[customTracks.length - 1]
      setCurrentTrack(nextTrack)
      setPlaybackError(null)
      audio.src = nextTrack.url
      audio.currentTime = 0
      audio.load()
      await audio.play()
      setIsPlaying(true)
    } catch (error) {
      console.error('Unable to play audio', error)
      setPlaybackError('Playback blocked by browser. Please allow audio and retry.')
    }
  }

  const handleDownload = () => {
    if (!currentTrack) {
      alert('Upload a track first.')
      return
    }
    const link = document.createElement('a')
    link.href = currentTrack.url
    link.download = `${currentTrack.title || 'track'}.mp3`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleShare = async () => {
    if (!currentTrack) {
      alert('Upload a track first.')
      return
    }
    const shareData = {
      title: currentTrack.title,
      text: `Listen to ${currentTrack.title}`,
      url: currentTrack.url,
    }
    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (error) {
        console.error('Share failed', error)
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(currentTrack.url)
        alert('Track link copied to clipboard!')
      } catch (error) {
        console.error('Copy failed', error)
      }
    }
  }

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden py-24">
      {/* 3D Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/80" />
      </div>
      <div className="hero-gradient z-10 pointer-events-none" />
      <div className="neon-grid z-0 pointer-events-none" />

      {/* Content Overlay */}
      <div className="relative z-20 container mx-auto px-6">
        <div className="flex flex-wrap items-center justify-between gap-6 text-xs uppercase tracking-[0.4em] text-white/70 mb-10">
          <span>Studio Log 07</span>
          <span>Live Console // Direct Master</span>
          <span>Ultra Hi-Fi Lab</span>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,0.55fr)_minmax(0,0.45fr)] gap-12 items-center">
          <div>
            <motion.span
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 text-xs tracking-[0.4em] uppercase text-white/70 mb-6"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Waves className="w-4 h-4 text-primary-300" />
              Artist Briefing
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, type: 'spring' }}
              className="text-5xl md:text-7xl font-semibold leading-tight mb-6 gradient-text"
            >
              BHARADWAJ BHAT Control Room
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl"
            >
              Professional cover song artist specializing in Kannada and Hindi music. Check out my profile for soulful renditions and unique musical interpretations.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mb-10"
            >
              <div className="relative w-64 h-64 rounded-[2rem] overflow-hidden border border-white/20 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
                <Image
                  src="/uploads/covers/1764055863174-fc8d774d86be.jpeg"
                  alt="Nova Tempo portrait"
                  width={512}
                  height={512}
                  className="w-full h-full object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-xs uppercase tracking-[0.4em] text-white/70">
                  Artist Photo — Live Session
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-4 mb-10"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePlayToggle}
                className="px-8 py-4 rounded-full bg-primary-500 hover:bg-primary-400 text-white font-semibold flex items-center gap-2 shadow-[0_10px_40px_rgba(0,240,255,0.25)]"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                {isPlaying ? 'Pause' : 'Play'}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDownload}
                className="px-8 py-4 rounded-full border border-white/20 text-white font-semibold flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                Download
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleShare}
                className="px-8 py-4 rounded-full border border-white/20 text-white font-semibold flex items-center gap-2"
              >
                <Share2 className="w-5 h-5" />
                Share
              </motion.button>
            </motion.div>

            <div className="glass rounded-3xl p-6 backdrop-blur-xl border border-white/10 space-y-6">
              <div className="flex items-center justify-between mb-4 text-xs uppercase tracking-[0.4em] text-white/60">
                <span>Now Playing</span>
                <span>Chrome Edition</span>
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <p className="text-2xl font-semibold">
                    {currentTrack ? currentTrack.title : 'No Tape Loaded'}
                  </p>
                  <p className="text-white/60 text-sm">
                    BPM {currentTrack?.bpm ?? '--'}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 text-primary-200">
                    <Volume2 className="w-4 h-4" />
                    <span>{isPlaying ? 'Playing' : 'Standby'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-accent-200">
                    <Waves className="w-4 h-4" />
                    <span>Dolby HX</span>
                  </div>
                </div>
              </div>
              {playbackError && (
                <p className="text-sm text-red-300 mt-4">{playbackError}</p>
              )}
              <div className="pt-4 border-t border-white/10">
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.4em] text-white/60 mb-4">
                  <span>Radio Scan</span>
                  <span>{frequency.toFixed(1)} FM</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="120"
                  step="0.5"
                  value={frequency}
                  onChange={(e) => setFrequency(parseFloat(e.target.value))}
                  className="w-full accent-primary-400"
                />
                <div className="mt-4 h-16 flex items-end gap-1 overflow-hidden">
                  <AnimatePresence>
                    {Array.from({ length: 32 }).map((_, idx) => {
                      const height = 10 + Math.abs(Math.sin(frequency * 0.15 + idx)) * 40
                      return (
                        <motion.span
                          key={idx}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{
                            opacity: isPlaying ? 1 : 0.3,
                            y: 0,
                            height: isPlaying ? height : 10,
                          }}
                          exit={{ opacity: 0, y: 20 }}
                          transition={{ duration: 0.3 }}
                          className="flex-1 bg-gradient-to-b from-primary-300 to-accent-400 rounded-full"
                          style={{ height }}
                        />
                      )
                    })}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -top-12 -right-8 hidden md:block">
              <div className="px-4 py-2 rounded-full bg-white/10 text-xs uppercase tracking-[0.4em] text-white/70 border border-white/20">
                Limited drop 2025
              </div>
            </div>
            <div className="glass rounded-[40px] p-6 backdrop-blur-2xl border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.5)]">
              <div className="h-[420px] rounded-[30px] overflow-hidden border border-white/10 bg-black/40">
                <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
                  <CassetteScene isPlaying={isPlaying} />
                </Canvas>
              </div>
              <div className="mt-6 flex items-center justify-between text-xs uppercase tracking-[0.4em] text-white/60">
                <span>Type II Chrome</span>
                <span>Noise Floor -12dB</span>
                <span>Hi-Fi Studio</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

