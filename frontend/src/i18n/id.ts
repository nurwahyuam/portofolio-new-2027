import type { Key } from './en'

export const id: Record<Key, string> = {
  'nav.about': 'Tentang', 'nav.projects': 'Proyek', 'nav.skills': 'Skill', 'nav.experience': 'Pengalaman',
  'nav.github': 'GitHub', 'nav.blog': 'Blog', 'nav.contact': 'Kontak',
  'nav.theme': 'Ganti tema', 'nav.menu': 'Menu', 'nav.language': 'Bahasa',

  'hero.viewProjects': 'Lihat Proyek',
  'hero.illustration': 'Ilustrasi editor kode Golang yang terhubung ke antarmuka web, dikelilingi teknologi React, MySQL, dan REST',
  'about.education': 'Pendidikan',

  'gh.contributions': 'kontribusi', 'gh.lastYear': 'dalam setahun terakhir', 'gh.less': 'Sedikit', 'gh.more': 'Banyak',
  'gh.tooltip': '{n} kontribusi pada {date}', 'gh.aria': '{n} kontribusi dalam setahun terakhir',

  'blog.allPosts': 'Semua artikel', 'blog.eyebrow': 'Blog', 'blog.title': 'Catatan dari membangun perangkat lunak',
  'blog.empty': 'Belum ada artikel.', 'blog.filterAll': 'Semua', 'blog.minRead': '{n} menit baca', 'blog.notFound': 'Artikel tidak ditemukan.',
  'project.all': 'Semua proyek', 'project.notFound': 'Proyek tidak ditemukan.', 'project.live': 'Demo langsung',

  'footer.rights': '© {year} {name}. Hak cipta dilindungi.',
  'footer.tagline': 'Membangun pengalaman digital lewat kode & kreativitas.', 'footer.cta': 'Ayo ngobrol',
  'footer.navigate': 'Navigasi', 'footer.connect': 'Terhubung', 'footer.home': 'Beranda',
  'footer.builtWith': 'Dibangun dengan React, Go, dan MySQL', 'footer.backToTop': 'Kembali ke atas',
  'state.loading': 'Memuat', 'state.wrong': 'Terjadi kesalahan', 'state.retry': 'Coba lagi',
  'state.network': 'Tidak dapat terhubung ke server. Coba lagi nanti.', 'state.noData': 'Data tidak tersedia.',
  'notfound.back': 'Kembali ke beranda',

  'chat.title': 'Asisten {name}', 'chat.subtitle': 'Asisten virtual', 'chat.close': 'Tutup', 'chat.open': 'Buka chat',
  'chat.closeChat': 'Tutup chat', 'chat.typing': 'Mengetik', 'chat.placeholder': 'Tulis pertanyaan…', 'chat.send': 'Kirim',
  'chat.disclaimer': 'Jawaban otomatis dari isi portfolio ini', 'chat.hint': 'Tanya apa saja soal portfolio ini',

  'captcha.title': 'Satu langkah lagi', 'captcha.body': 'Verifikasi dulu bahwa Anda bukan robot. Pesan akan terkirim otomatis setelahnya.',
  'captcha.close': 'Tutup', 'captcha.sending': 'Mengirim pesan…', 'captcha.loading': 'Memuat verifikasi…',
  'captcha.error': 'Verifikasi tidak dapat dimuat. Muat ulang halaman, atau hubungi saya lewat WhatsApp atau email.',

  'contact.eyebrow': 'Hubungi saya', 'contact.heading1': 'Ayo bangun sesuatu', 'contact.heading2': 'bersama',
  'contact.intro': 'Punya proyek, pertanyaan, atau sekadar ingin menyapa? Pilih salah satu jalur di bawah, atau tulis pesan lewat formulir.',
  'contact.whatsapp': 'WhatsApp', 'contact.chatDirect': 'Chat langsung', 'contact.email': 'Email',
  'contact.copyEmail': 'Salin alamat email', 'contact.copied': 'Tersalin', 'contact.openProfile': 'Buka profil',
  'contact.waIntro': 'Halo {name}, saya melihat portfolio Anda dan ingin berbincang.', 'contact.waForm': 'Halo {name}, saya {who}. {message}',
  'contact.formTitle': 'Kirim pesan', 'contact.formHint': 'Isi formulir di bawah ini. Semua kolom wajib diisi.',
  'contact.name': 'Nama lengkap', 'contact.emailLabel': 'Email', 'contact.emailHint': 'Dipakai untuk membalas pesan Anda.',
  'contact.message': 'Pesan', 'contact.messageHint': 'Ceritakan kebutuhan Anda (minimal 10 karakter).',
  'contact.send': 'Kirim pesan', 'contact.sending': 'Mengirim…', 'contact.viaWhatsApp': 'Kirim lewat WhatsApp',
  'contact.captchaNote': 'Setelah menekan “Kirim pesan”, Anda akan diminta verifikasi “Saya bukan robot”. ',
  'contact.privacy': 'Nama, email, dan pesan Anda disimpan di server situs ini untuk keperluan membalas.',
  'contact.sentTitle': 'Pesan terkirim, terima kasih {name}!', 'contact.sentBody': 'Pesan Anda sudah diterima. Balasan akan dikirim lewat email yang Anda isi.',
  'contact.another': 'Kirim pesan lain',
  'err.nameRequired': 'Nama wajib diisi.', 'err.nameShort': 'Nama minimal 2 karakter.',
  'err.emailRequired': 'Email wajib diisi.', 'err.emailInvalid': 'Format email belum benar, contoh: nama@email.com.',
  'err.msgRequired': 'Pesan wajib diisi.', 'err.msgShort': 'Pesan terlalu pendek: minimal 10 karakter (sekarang {n}).',
  'contact.err.network': 'Tidak dapat terhubung ke server. Coba lagi nanti, atau hubungi saya lewat WhatsApp atau email.',
  'contact.err.failed': 'Pesan belum terkirim. Silakan coba lagi.',
  'contact.err.invalid_input': 'Data tidak valid: periksa panjang nama, email, dan pesan.',
  'contact.err.captcha_failed': 'Verifikasi captcha gagal. Centang “Saya bukan robot” lalu coba lagi.',
  'contact.err.captcha_unavailable': 'Layanan verifikasi sedang tidak tersedia. Coba lagi nanti.',
  'contact.err.rate_limited': 'Terlalu banyak permintaan. Coba lagi beberapa saat lagi.',
}
