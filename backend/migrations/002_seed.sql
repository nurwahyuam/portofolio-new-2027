-- Only facts stated in the brief. Everything else stays empty until provided.
INSERT INTO profiles (id, full_name, headline, education_degree, education_institution, education_gpa)
VALUES (1, 'Nurwahyu Akbar Maulidy', 'Building Digital Experiences Through Code & Creativity.',
        'S1 Sistem Informasi', 'UPN Veteran Jawa Timur', '3.89/4.00') ON CONFLICT (id) DO NOTHING;
INSERT INTO projects (slug, title, category, sort_order) VALUES
 ('siapa-peka','SIAPA PEKA','Sistem Informasi Pencegahan Perkawinan Anak',1),
 ('farmacare','Farmacare','Monitoring Efek Samping Obat',2),
 ('tanimart','TaniMart','E-commerce Pertanian',3),
 ('seduh-kopi','Seduh Kopi','Sistem Kasir',4),
 ('nasi-bungkusku','Nasi Bungkusku','Landing Page',5),
 ('iot-herbal-boiling-control','IoT Herbal Boiling Control','Sistem Pengendalian Suhu Berbasis IoT',6)
ON CONFLICT (slug) DO NOTHING;
