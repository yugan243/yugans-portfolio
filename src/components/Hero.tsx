import { lazy, Suspense } from 'react'
import { motion, type Variants } from 'motion/react'
import { profile } from '../data/profile'
import SocialHex from './SocialHex'
import ProjectList from './ProjectList'
import CityMap from './CityMap'
import LocalTime from './LocalTime'

const Badge3D = lazy(() => import('../three/Badge3D'))

const ease = [0.22, 1, 0.36, 1] as const

const panel: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, ease, when: 'beforeChildren', staggerChildren: 0.09 } },
}

const card: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98, filter: 'blur(10px)' },
  show: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transition: { duration: 0.8, ease } },
}

export default function Hero() {
  const p = profile
  return (
    <section className="hero" id="home">
      <motion.div className="panel" variants={panel} initial="hidden" animate="show">
        {/* ---------- Left column ---------- */}
        <div className="col col-left">
          <motion.article className="card intro" variants={card}>
            <span className="handle">{p.handle}</span>
            <h1 className="title">
              <motion.span
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.8, ease }}
              >
                Hello!
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.68, duration: 0.8, ease }}
              >
                I'm {p.firstName}
              </motion.span>
            </h1>
            <div className="intro-bottom">
              <p className="bio">
                <strong>{p.role}</strong> {p.bio}
              </p>
              <ul className="tags">
                {p.tags.map((t, i) => (
                  <motion.li
                    key={t}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 + i * 0.05, duration: 0.5, ease }}
                  >
                    {t}
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.article>

          <motion.article className="card location" variants={card}>
            <div className="location-text">
              <strong>{p.location}</strong>
              <LocalTime timeZone={p.timeZone} />
            </div>
            <CityMap />
          </motion.article>

          <motion.div className="card actions" variants={card}>
            <a className="btn btn-primary" href={`mailto:${p.email}`}>
              Contact me
            </a>
            <a className="btn btn-ghost" href={p.cv} target="_blank" rel="noreferrer">
              CV
            </a>
          </motion.div>
        </div>

        {/* ---------- Centre: 3D badge ---------- */}
        <motion.article className="card stage" variants={card}>
          <div className="stage-glow" aria-hidden />
          <div className="stage-grid" aria-hidden />
          <Suspense fallback={null}>
            <Badge3D photo={p.photo} wordmark={p.badgeWordmark} name={p.fullName} role={p.role} />
          </Suspense>
          <div className="stage-caption">
            <strong>{p.badgeCaption}</strong>
            <span>{p.badgeSubCaption}</span>
          </div>
        </motion.article>

        {/* ---------- Right column ---------- */}
        <div className="col col-right">
          <motion.article className="card socials" variants={card}>
            <SocialHex socials={p.socials} status={p.status} />
          </motion.article>

          <motion.article className="card latest" variants={card}>
            <h2 className="card-heading">Latest projects</h2>
            <ProjectList projects={p.projects} />
          </motion.article>
        </div>
      </motion.div>
    </section>
  )
}
