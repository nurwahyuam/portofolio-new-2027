export const en = {
  'nav.about': 'About', 'nav.projects': 'Projects', 'nav.skills': 'Skills', 'nav.experience': 'Experience',
  'nav.github': 'GitHub', 'nav.blog': 'Blog', 'nav.contact': 'Contact',
  'nav.theme': 'Toggle theme', 'nav.menu': 'Menu', 'nav.language': 'Language',

  'hero.viewProjects': 'View Projects',
  'hero.illustration': 'Illustration of a Go code editor connected to a web interface, surrounded by React, MySQL, and REST',
  'about.education': 'Education',

  'gh.contributions': 'contributions', 'gh.lastYear': 'in the last year', 'gh.less': 'Less', 'gh.more': 'More',
  'gh.tooltip': '{n} contributions on {date}', 'gh.aria': '{n} contributions in the last year',

  'blog.allPosts': 'All posts', 'blog.eyebrow': 'Blog', 'blog.title': 'Notes from building software',
  'blog.empty': 'No posts yet.', 'blog.filterAll': 'All', 'blog.minRead': '{n} min read', 'blog.notFound': 'Post not found.',
  'project.all': 'All projects', 'project.notFound': 'Project not found.', 'project.live': 'Live demo',

  'footer.rights': '© {year} {name}. All rights reserved.',
  'footer.tagline': 'Building digital experiences through code & creativity.', 'footer.cta': 'Let’s talk',
  'footer.navigate': 'Navigate', 'footer.connect': 'Connect', 'footer.home': 'Home',
  'footer.builtWith': 'Built with React, Go, and MySQL', 'footer.backToTop': 'Back to top',
  'state.loading': 'Loading', 'state.wrong': 'Something went wrong', 'state.retry': 'Try again',
  'state.network': 'Cannot reach the server. Please try again later.', 'state.noData': 'No data available.',
  'notfound.back': 'Back to home',

  'chat.title': '{name}’s assistant', 'chat.subtitle': 'Virtual assistant', 'chat.close': 'Close', 'chat.open': 'Open chat',
  'chat.closeChat': 'Close chat', 'chat.typing': 'Typing', 'chat.placeholder': 'Type a question…', 'chat.send': 'Send',
  'chat.disclaimer': 'Automated answers from this portfolio’s content', 'chat.hint': 'Ask me anything about this portfolio',

  'captcha.title': 'One more step', 'captcha.body': 'Verify that you’re not a robot. Your message will be sent automatically afterwards.',
  'captcha.close': 'Close', 'captcha.sending': 'Sending message…', 'captcha.loading': 'Loading verification…',
  'captcha.error': 'Couldn’t load the verification. Reload the page, or contact me via WhatsApp or email instead.',

  'contact.eyebrow': 'Get in touch', 'contact.heading1': 'Let’s build something', 'contact.heading2': 'together',
  'contact.intro': 'Have a project, a question, or just want to say hi? Pick a channel below, or send a message with the form.',
  'contact.whatsapp': 'WhatsApp', 'contact.chatDirect': 'Chat directly', 'contact.email': 'Email',
  'contact.copyEmail': 'Copy email address', 'contact.copied': 'Copied', 'contact.openProfile': 'Open profile',
  'contact.waIntro': 'Hi {name}, I saw your portfolio and would like to talk.', 'contact.waForm': 'Hi {name}, I’m {who}. {message}',
  'contact.formTitle': 'Send a message', 'contact.formHint': 'Fill in the form below. All fields are required.',
  'contact.name': 'Full name', 'contact.emailLabel': 'Email', 'contact.emailHint': 'Used to reply to your message.',
  'contact.message': 'Message', 'contact.messageHint': 'Tell me what you need (at least 10 characters).',
  'contact.send': 'Send message', 'contact.sending': 'Sending…', 'contact.viaWhatsApp': 'Send via WhatsApp',
  'contact.captchaNote': 'After you press “Send message”, you’ll be asked to verify that you’re not a robot. ',
  'contact.privacy': 'Your name, email, and message are stored on this site’s server so I can reply.',
  'contact.sentTitle': 'Message sent, thank you {name}!', 'contact.sentBody': 'Your message has been received. A reply will be sent to the email you provided.',
  'contact.another': 'Send another message',
  'err.nameRequired': 'Name is required.', 'err.nameShort': 'Name must be at least 2 characters.',
  'err.emailRequired': 'Email is required.', 'err.emailInvalid': 'That email format looks wrong, e.g. name@email.com.',
  'err.msgRequired': 'Message is required.', 'err.msgShort': 'Message is too short: at least 10 characters (currently {n}).',
  'contact.err.network': 'Cannot reach the server. Please try again later, or contact me via WhatsApp or email.',
  'contact.err.failed': 'Your message could not be sent. Please try again.',
  'contact.err.invalid_input': 'Invalid data: check the length of your name, email, and message.',
  'contact.err.captcha_failed': 'Captcha verification failed. Tick “I’m not a robot” and try again.',
  'contact.err.captcha_unavailable': 'The verification service is unavailable. Please try again later.',
  'contact.err.rate_limited': 'Too many requests. Please try again in a moment.',
} as const

export type Key = keyof typeof en
