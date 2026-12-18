import type { Experience, Profile, Project, Skill } from '../types'
import type { Post } from './blog'
import { findWhatsApp, waUrl } from './contact'

// Rule-based assistant: it answers only from the portfolio data it is given (no AI model, no network calls).

export type Lang = 'id' | 'en'
export interface Action { label: string; href?: string; to?: string }
export interface Reply { lang: Lang; text: string; actions?: Action[] }
export interface BotData { profile: Profile; projects: Project[]; skills: Skill[]; experiences: Experience[]; posts: Post[] }

export const CHIPS: Record<Lang, string[]> = {
  id: ['Proyek', 'Skill', 'Pengalaman', 'Kontak'],
  en: ['Projects', 'Skills', 'Experience', 'Contact'],
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const has = (t: string, kw: string) => new RegExp(`(^| )${esc(kw)}( |$)`).test(t)

const EN_W = ['hello', 'hi', 'what', 'who', 'your', 'you', 'are', 'can', 'do', 'does', 'tell', 'me', 'about', 'how', 'where', 'which', 'show', 'list', 'please', 'thanks', 'projects', 'skills', 'experience', 'contact', 'hire', 'work', 'available', 'education']
const ID_W = ['halo', 'hai', 'apa', 'siapa', 'kamu', 'anda', 'bisa', 'ceritakan', 'tentang', 'bagaimana', 'dimana', 'mana', 'tolong', 'proyek', 'keahlian', 'pengalaman', 'kontak', 'hubungi', 'kuliah', 'pendidikan', 'tersedia', 'dong', 'ya', 'yang', 'dan', 'untuk', 'saya', 'aku', 'terima', 'kasih', 'makasih']

function detect(t: string, prev: Lang): Lang {
  const w = t.split(' ')
  const en = w.filter((x) => EN_W.includes(x)).length
  const id = w.filter((x) => ID_W.includes(x)).length
  return en > id ? 'en' : id > en ? 'id' : prev
}

// Order matters: on equal scores the earlier intent wins, so "greet" stays last.
const INTENTS: [string, string[]][] = [
  ['bot', ['bot', 'chatbot', 'robot', 'asisten', 'assistant', 'kamu siapa', 'siapa kamu', 'are you', 'ai']],
  ['projects', ['proyek', 'project', 'projects', 'portofolio', 'portfolio', 'karya', 'work', 'works', 'dibuat', 'built']],
  ['skills', ['skill', 'skills', 'keahlian', 'kemampuan', 'teknologi', 'tech', 'stack', 'tools', 'framework', 'menguasai', 'expertise']],
  ['experience', ['pengalaman', 'experience', 'kerja', 'magang', 'intern', 'internship', 'organisasi', 'career', 'karir']],
  ['education', ['pendidikan', 'education', 'kuliah', 'kampus', 'universitas', 'ipk', 'gpa', 'lulusan', 'jurusan', 'study', 'degree']],
  ['availability', ['available', 'tersedia', 'ketersediaan', 'lowongan', 'jadwal', 'freelance', 'open to work']],
  ['contact', ['kontak', 'contact', 'hubungi', 'email', 'surel', 'wa', 'whatsapp', 'telepon', 'telp', 'nomor', 'reach', 'hire', 'rekrut', 'kolaborasi', 'collab', 'collaborate', 'kerjasama']],
  ['blog', ['blog', 'artikel', 'article', 'articles', 'tulisan', 'posts', 'post', 'menulis', 'writing']],
  ['github', ['github', 'repo', 'repository', 'kode', 'code', 'open source', 'kontribusi', 'contribution']],
  ['about', ['siapa', 'who', 'tentang', 'about', 'kenalan', 'profil', 'profile', 'intro', 'yourself', 'dirimu']],
  ['thanks', ['terima kasih', 'makasih', 'thanks', 'thank you', 'thx', 'tengkyu']],
  ['bye', ['bye', 'dadah', 'sampai jumpa', 'see you']],
  ['greet', ['halo', 'hai', 'hi', 'hello', 'hey', 'pagi', 'siang', 'sore', 'malam', 'selamat']],
]

function intentOf(t: string) {
  let best = ''
  let score = 0
  for (const [id, kws] of INTENTS) {
    const s = kws.filter((k) => has(t, k)).length
    if (s > score) { best = id; score = s }
  }
  return best
}

const bullets = (xs: string[]) => xs.map((x) => `• ${x}`).join('\n')

function contactActions(d: BotData, lang: Lang): Action[] {
  const first = d.profile.fullName.split(' ')[0]
  const wa = findWhatsApp(d.profile.socialLinks)
  const out: Action[] = []
  if (wa) out.push({ label: 'WhatsApp', href: waUrl(wa.url, lang === 'id' ? `Halo ${first}, saya melihat portfolio Anda dan ingin bertanya.` : `Hi ${first}, I saw your portfolio and would like to ask something.`) })
  if (d.profile.email) out.push({ label: 'Email', href: `mailto:${d.profile.email}` })
  out.push({ label: lang === 'id' ? 'Form kontak' : 'Contact form', to: '/#contact' })
  return out
}

export function welcome(d: BotData, lang: Lang): Reply {
  const first = d.profile.fullName.split(' ')[0]
  return {
    lang,
    text: lang === 'id'
      ? `Halo! Saya asisten virtual portfolio ${first}. Saya bisa bercerita soal proyek, skill, pengalaman, atau cara menghubungi. Mau mulai dari mana?`
      : `Hi! I'm ${first}'s portfolio assistant. I can tell you about projects, skills, experience, or how to get in touch. Where would you like to start?`,
  }
}

export function reply(input: string, d: BotData, prev: Lang): Reply {
  const t = norm(input)
  const lang = detect(t, prev)
  const L = (id: string, en: string) => (lang === 'id' ? id : en)
  const p = d.profile
  const first = p.fullName.split(' ')[0]

  // A specific project named in the question?
  const proj = d.projects.find((x) => {
    const title = norm(x.title)
    return has(t, title) || has(t, title.replace(/ /g, '')) || has(t, x.slug.replace(/-/g, ' '))
  })
  if (proj) {
    const techs = proj.technologies.map((x) => x.name).join(', ')
    const actions: Action[] = [{ label: L('Buka detail proyek', 'Open project'), to: `/projects/${proj.slug}` }]
    if (proj.githubUrl) actions.push({ label: 'GitHub', href: proj.githubUrl })
    if (proj.liveUrl) actions.push({ label: 'Live demo', href: proj.liveUrl })
    return {
      lang,
      text: [`${proj.title}${proj.category ? ` — ${proj.category}` : ''}`,
        proj.description || L('Deskripsi lengkap proyek ini belum ditambahkan.', 'A full description has not been added for this project yet.'),
        techs ? L(`Teknologi: ${techs}`, `Tech: ${techs}`) : ''].filter(Boolean).join('\n\n'),
      actions,
    }
  }

  switch (intentOf(t)) {
    case 'bot':
      return { lang, text: L(`Saya asisten virtual berbasis aturan, bukan AI generatif. Jawaban saya diambil dari isi portfolio ini. Untuk hal lain, hubungi ${first} langsung.`,
        `I'm a rule-based virtual assistant, not a generative AI. My answers come from this portfolio's content. For anything else, contact ${first} directly.`), actions: contactActions(d, lang) }
    case 'about': {
      const edu = p.educationInstitution ? L(`Pendidikan: ${p.educationDegree} di ${p.educationInstitution}${p.educationGpa ? `, IPK ${p.educationGpa}` : ''}.`,
        `Education: ${p.educationDegree} at ${p.educationInstitution}${p.educationGpa ? `, GPA ${p.educationGpa}` : ''}.`) : ''
      return { lang, text: [`${p.fullName} — Software Engineer & Full-Stack Developer.`, p.about || p.summary, edu].filter(Boolean).join('\n\n'),
        actions: [{ label: L('Lihat proyek', 'See projects'), to: '/#projects' }, { label: L('Kontak', 'Contact'), to: '/#contact' }] }
    }
    case 'projects':
      if (d.projects.length === 0) return { lang, text: L('Belum ada proyek yang ditampilkan.', 'No projects are listed yet.') }
      return { lang, text: `${L('Ini proyek di portfolio ini:', 'Projects in this portfolio:')}\n${bullets(d.projects.slice(0, 8).map((x) => `${x.title}${x.category ? ` — ${x.category}` : ''}`))}\n\n${L('Sebut nama proyeknya untuk detail.', 'Mention a project name for details.')}`,
        actions: [{ label: L('Buka bagian proyek', 'Open projects'), to: '/#projects' }] }
    case 'skills': {
      const groups = d.skills.reduce<Record<string, string[]>>((acc, s) => { (acc[s.category] ??= []).push(s.name); return acc }, {})
      const lines = Object.entries(groups).map(([c, n]) => `${c}: ${n.join(', ')}`)
      if (lines.length > 0) return { lang, text: `${L('Skill dan teknologi:', 'Skills and technologies:')}\n${bullets(lines)}`, actions: [{ label: L('Lihat bagian skill', 'Open skills'), to: '/#skills' }] }
      const techs = [...new Set(d.projects.flatMap((x) => x.technologies.map((y) => y.name)))]
      return { lang, text: techs.length > 0 ? L(`Daftar skill belum diisi, tetapi teknologi yang dipakai di proyek: ${techs.join(', ')}.`, `The skills list is empty, but projects use: ${techs.join(', ')}.`)
        : L('Daftar skill belum ditambahkan.', 'The skills list has not been added yet.'), actions: contactActions(d, lang).slice(-1) }
    }
    case 'experience':
      if (d.experiences.length === 0) return { lang, text: L('Belum ada pengalaman yang dicantumkan di portfolio ini.', 'No experience has been listed in this portfolio yet.'), actions: contactActions(d, lang).slice(-1) }
      return { lang, text: `${L('Pengalaman:', 'Experience:')}\n${bullets(d.experiences.slice(0, 5).map((e) => `${e.title}${e.organization ? ` — ${e.organization}` : ''}${e.period ? ` (${e.period})` : ''}`))}`,
        actions: [{ label: L('Lihat bagian pengalaman', 'Open experience'), to: '/#experience' }] }
    case 'education':
      return { lang, text: p.educationInstitution ? L(`${p.educationDegree} di ${p.educationInstitution}${p.educationGpa ? `, IPK ${p.educationGpa}` : ''}.`, `${p.educationDegree} at ${p.educationInstitution}${p.educationGpa ? `, GPA ${p.educationGpa}` : ''}.`)
        : L('Informasi pendidikan belum ditambahkan.', 'Education details have not been added yet.') }
    case 'availability':
      return { lang, text: L(`Soal ketersediaan dan jadwal, paling tepat langsung ditanyakan ke ${first}.`, `For availability and scheduling, it's best to ask ${first} directly.`), actions: contactActions(d, lang) }
    case 'contact': {
      const wa = findWhatsApp(p.socialLinks)
      const lines = [p.email && `Email: ${p.email}`, wa && 'WhatsApp', ...p.socialLinks.filter((l) => l !== wa).map((l) => l.platform)].filter(Boolean) as string[]
      return { lang, text: lines.length > 0 ? `${L(`Kamu bisa menghubungi ${first} lewat:`, `You can reach ${first} via:`)}\n${bullets(lines)}` : L('Kamu bisa mengirim pesan lewat form kontak di bagian bawah halaman.', 'You can send a message through the contact form at the bottom of the page.'),
        actions: contactActions(d, lang) }
    }
    case 'blog':
      if (d.posts.length === 0) return { lang, text: L('Belum ada artikel yang terbit.', 'No articles have been published yet.') }
      return { lang, text: `${L('Artikel terbaru:', 'Latest articles:')}\n${bullets(d.posts.slice(0, 3).map((x) => x.title))}`,
        actions: [...d.posts.slice(0, 3).map((x) => ({ label: x.title.length > 26 ? `${x.title.slice(0, 25)}…` : x.title, to: `/blog/${x.slug}` })), { label: L('Semua artikel', 'All posts'), to: '/blog' }] }
    case 'github': {
      const gh = p.socialLinks.find((l) => l.platform.trim().toLowerCase() === 'github')
      return { lang, text: gh ? L('Kode dan aktivitas kontribusi ada di GitHub.', 'Code and contribution activity are on GitHub.') : L('Tautan GitHub belum ditambahkan.', 'A GitHub link has not been added yet.'),
        actions: gh ? [{ label: 'GitHub', href: gh.url }, { label: L('Grafik kontribusi', 'Contribution graph'), to: '/#github' }] : undefined }
    }
    case 'thanks':
      return { lang, text: L('Sama-sama! Ada lagi yang ingin ditanyakan?', 'You\'re welcome! Anything else you\'d like to know?') }
    case 'bye':
      return { lang, text: L(`Sampai jumpa! Kalau ingin ngobrol langsung dengan ${first}, silakan hubungi lewat kontak.`, `See you! To talk to ${first} directly, just get in touch.`), actions: contactActions(d, lang) }
    case 'greet':
      return welcome(d, lang)
    default:
      return { lang, text: L('Hmm, saya belum paham maksudnya. Coba tanya soal proyek, skill, pengalaman, pendidikan, blog, atau kontak.', 'Hmm, I didn\'t quite get that. Try asking about projects, skills, experience, education, the blog, or contact details.'), actions: contactActions(d, lang) }
  }
}
