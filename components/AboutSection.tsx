'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { Music, Award, Mic, TrendingUp } from 'lucide-react'

export default function AboutSection() {
  const stats = [
    { icon: Music, label: 'Albums', value: '12+' },
    { icon: Award, label: 'Awards', value: '25+' },
    { icon: Mic, label: 'Live Shows', value: '150+' },
    { icon: TrendingUp, label: 'Streams', value: '10M+' },
  ]

  return (
    <section id="about" className="py-20 px-6 relative">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-4 gradient-text">About Me</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Discover the journey behind the music
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="glass rounded-2xl p-8 backdrop-blur-xl">
              <div className="aspect-square rounded-2xl overflow-hidden mb-6 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
                <Image
                  src="/uploads/covers/bharadwaj.jpeg"
                  alt="Bharathwaj Bhat performing"
                  width={640}
                  height={640}
                  className="w-full h-full object-cover"
                  priority
                />
              </div>
              <h3 className="text-3xl font-bold mb-4">BHARATHWAJ BHAT</h3>
              <p className="text-gray-300 leading-relaxed mb-4">A soulful singer with a deep passion for music, they pour their heart into every melody they create. 
                With a voice that beautifully blends emotion and expression, they are known for bringing Hindi and Kannada songs to life. From soft, soothing tunes to energetic, vibrant performances, their love for singing shines through in every note. Dedicated, passionate, and always exploring new musical horizons, they continue to connect with listeners through their heartfelt renditions and melodic storytelling.

              </p>
              <p className="text-gray-300 leading-relaxed">
                I blend multiple genres to create a unique sound that&apos;s both innovative and
                timeless. Each composition tells a story, and every performance is a journey into
                the depths of musical expression.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            {[
              { title: 'Musical Journey', desc: 'I began my musical journey with a love for Kannada and Hindi melodies, growing into a dedicated creator of soulful cover songs and modern productions.' },
              { title: 'Genre Fusion', desc: 'I blend traditional Indian sounds with contemporary styles, creating fresh and unique takes on every track I produce.' },
              { title: 'Collaborations', desc: 'I enjoy working with singers, musicians, and producers, bringing together creative ideas to craft meaningful and memorable music.' },
              { title: 'Innovation', desc: 'I love experimenting with new sounds, techniques, and arrangements to reimagine songs in a way that feels modern, vibrant, and original.' },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass rounded-xl p-6 hover:bg-white/10 transition-colors"
              >
                <h4 className="text-xl font-semibold mb-2 text-primary-400">{item.title}</h4>
                <p className="text-gray-300">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>

      </div>
    </section>
  )
}

