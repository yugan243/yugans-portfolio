// All the personal content of the hero lives here, so it can be edited
// without touching any component.

export type SocialKey =
  | 'github'
  | 'linkedin'
  | 'kaggle'
  | 'leetcode'
  | 'medium'
  | 'email'

export interface Social {
  key: SocialKey
  label: string
  href: string
}

export interface Project {
  title: string
  subtitle: string
  href: string
  icon: 'shield' | 'robot' | 'code' | 'mail' | 'game'
  /** two colours for the thumbnail gradient */
  tint: [string, string]
}

export const profile = {
  handle: '@yugan243',
  firstName: 'Yugan',
  fullName: 'Yugan Nimsara',
  /** Shown in white, the rest of the bio follows in grey. */
  role: 'AI & Software Engineer',
  bio: 'building agentic AI systems, machine learning pipelines and full-stack web apps. I turn ideas into products that are fast, reliable and a joy to use.',
  tags: ['LLM Agents', 'LangGraph', 'PyTorch', 'Python', 'React', 'TypeScript'],

  location: 'Colombo, LK',
  timeZone: 'Asia/Colombo',

  /** Text printed on the 3D badge */
  badgeWordmark: 'yugan',
  badgeCaption: 'Digital Pass',
  badgeSubCaption: 'Drag to spin it',

  /**
   * Your photo for the 3D badge. Put the file in /public and point here.
   * A PNG with the background removed looks best (the name then sits
   * behind you, like in the reference). Any normal photo works too.
   */
  photo: '/yugan.png',

  email: 'yugannimsara@gmail.com',
  cv: '/cv.pdf',

  /** Centre hexagon */
  status: 'Open to work',

  /** Order: top-left, top-right, mid-left, mid-right, bottom-left, bottom-right */
  socials: [
    { key: 'github', label: 'GitHub', href: 'https://github.com/yugan243' },
    { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { key: 'kaggle', label: 'Kaggle', href: 'https://www.kaggle.com/' },
    { key: 'leetcode', label: 'LeetCode', href: 'https://leetcode.com/' },
    { key: 'medium', label: 'Medium', href: 'https://medium.com/' },
    { key: 'email', label: 'Email', href: 'mailto:yugannimsara@gmail.com' },
  ] satisfies Social[],

  projects: [
    {
      title: 'Security Scanner',
      subtitle: 'Multi-agent system that finds vulnerabilities in any GitHub codebase',
      href: 'https://github.com/yugan243/security-scanner',
      icon: 'shield',
      tint: ['#0f5132', '#29d17a'],
    },
    {
      title: 'AI Task Manager Agent',
      subtitle: 'Agentic assistant that plans and tracks your work',
      href: 'https://github.com/yugan243/AI-Task-Manager-Agent',
      icon: 'robot',
      tint: ['#1e1b4b', '#7c6cff'],
    },
    {
      title: 'UI-to-Code Agent',
      subtitle: 'Turns UI screenshots into working front-end code',
      href: 'https://github.com/yugan243/Ui-To-Code-Agent',
      icon: 'code',
      tint: ['#0c2a4d', '#38bdf8'],
    },
    {
      title: 'MailSqueeze',
      subtitle: 'AI email summaries delivered to Telegram',
      href: 'https://github.com/yugan243/MailSqueeze',
      icon: 'mail',
      tint: ['#4a0d2e', '#ff4fa3'],
    },
    {
      title: 'Game Hub',
      subtitle: 'Game discovery web app in React + TypeScript',
      href: 'https://github.com/yugan243/game-hub',
      icon: 'game',
      tint: ['#3b2a06', '#ffb020'],
    },
  ] satisfies Project[],
}
