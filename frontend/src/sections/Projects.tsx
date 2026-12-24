import type { Project } from '../types'
import ProjectCard from '../components/ProjectCard'
import Section from '../components/Section'
import { useLang } from '../i18n/LangContext'

export default function Projects({ projects }: { projects: Project[] }) {
  const { t } = useLang()
  return (
    <Section id="projects" index="02" title={t('nav.projects')}>
      <div className="grid gap-5 md:grid-cols-3">{projects.map((p, i) => <ProjectCard key={p.slug} p={p} i={i} />)}</div>
    </Section>
  )
}
