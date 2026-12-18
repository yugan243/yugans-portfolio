import { motion } from 'motion/react'
import { HiOutlineShieldCheck, HiOutlineMail } from 'react-icons/hi'
import { RiRobot2Line, RiCodeSSlashLine, RiGamepadLine } from 'react-icons/ri'
import { FiArrowUpRight } from 'react-icons/fi'
import type { IconType } from 'react-icons'
import type { Project } from '../data/profile'

const ICONS: Record<Project['icon'], IconType> = {
  shield: HiOutlineShieldCheck,
  robot: RiRobot2Line,
  code: RiCodeSSlashLine,
  mail: HiOutlineMail,
  game: RiGamepadLine,
}

export default function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="projects">
      {projects.map((p, i) => {
        const Icon = ICONS[p.icon]
        return (
          <motion.li
            key={p.title}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.9 + i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <a className="project" href={p.href} target="_blank" rel="noreferrer">
              <span
                className="project-thumb"
                style={{ background: `radial-gradient(120% 120% at 20% 10%, ${p.tint[1]} 0%, ${p.tint[0]} 55%, #07080a 100%)` }}
              >
                <Icon />
              </span>
              <span className="project-text">
                <span className="project-title">{p.title}</span>
                <span className="project-sub">{p.subtitle}</span>
              </span>
              <FiArrowUpRight className="project-arrow" />
            </a>
          </motion.li>
        )
      })}
    </ul>
  )
}
