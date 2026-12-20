-- =============================================================================
-- Seed canonical 12 statutory practice areas (idempotent reference data)
-- Safe to run in all environments (dev, staging, production) via supabase db push.
-- =============================================================================

insert into public.practice_areas (
  slug, title_en, title_hi, description_en, description_hi,
  key_statutes, starting_fee, sort_order, is_active
) values
(
  'divorce-family',
  'Divorce & Family',
  'तलाक और पारिवारिक मामले',
  'Mutual consent divorce, maintenance, child custody, alimony, and Hindu/Special Marriage Act matters.',
  'आपसी सहमति से तलाक, भरण-पोषण, बच्चों की कस्टडी और विवाह अधिनियम संबंधी मामले।',
  array['Hindu Marriage Act, 1955', 'Special Marriage Act, 1954', 'BNSS Sec 144 (Maintenance)'],
  599, 1, true
),
(
  'criminal',
  'Criminal',
  'आपराधिक मामले',
  'FIR guidance, anticipatory & regular bail, quashing petitions, police station representation, and trial defence.',
  'एफआईआर मार्गदर्शन, अग्रिम व नियमित जमानत, और आपराधिक बचाव।',
  array['Bharatiya Nyaya Sanhita (BNS), 2023', 'Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023'],
  799, 2, true
),
(
  'property',
  'Property',
  'संपत्ति और भूमि विवाद',
  'Title verification, ancestral partition, RERA builder delays, mutation, sale deed review, and encroachment.',
  'संपत्ति स्वामित्व जांच, पैतृक बंटवारा, रेरा (RERA) और रजिस्ट्री विवाद।',
  array['Transfer of Property Act, 1882', 'RERA Act, 2016', 'Registration Act, 1908'],
  699, 3, true
),
(
  'consumer',
  'Consumer',
  'उपभोक्ता अधिकार',
  'Defective goods, service deficiency, insurance claim rejection, e-commerce refunds, and NCDRC/DCDRC filings.',
  'खराब उत्पाद, सेवा में कमी, बीमा क्लेम अस्वीकृति और उपभोक्ता फोरम शिकायतें।',
  array['Consumer Protection Act, 2019', 'E-Commerce Rules, 2020'],
  499, 4, true
),
(
  'cyber-crime',
  'Cyber Crime',
  'साइबर अपराध',
  'UPI/banking fraud, account freeze, online harassment, identity theft, and 1930 cyber cell escalation.',
  'यूपीआई/बैंकिंग धोखाधड़ी, खाता फ्रीज, ऑनलाइन उत्पीड़न और साइबर सेल सहायता।',
  array['Information Technology Act, 2000', 'BNS Sec 318 (Cheating)'],
  599, 5, true
),
(
  'labour-employment',
  'Labour & Employment',
  'श्रम और रोजगार',
  'Wrongful termination, unpaid salary/PF/gratuity, POSH workplace complaints, and employment contracts.',
  'अनुचित बर्खास्तगी, बकाया वेतन, पीएफ/ग्रेच्युटी और कार्यस्थल उत्पीड़न।',
  array['Payment of Wages Act', 'Payment of Gratuity Act', 'POSH Act, 2013'],
  499, 6, true
),
(
  'womens-rights',
  'Women''s Rights',
  'महिला अधिकार',
  'Stridhan recovery, workplace harassment, maternity benefits, dowry harassment, and legal protection.',
  'स्त्रीधन की वापसी, मातृत्व लाभ, दहेज उत्पीड़न और कानूनी संरक्षण।',
  array['Dowry Prohibition Act, 1961', 'Maternity Benefit Act', 'BNS Sec 85'],
  499, 7, true
),
(
  'domestic-violence',
  'Domestic Violence',
  'घरेलू हिंसा',
  'Protection orders, residence orders, monetary relief, and immediate magistrate applications under PWDVA.',
  'संरक्षण आदेश, निवास अधिकार, आर्थिक सहायता और मजिस्ट्रेट के समक्ष आवेदन।',
  array['Protection of Women from Domestic Violence Act, 2005'],
  499, 8, true
),
(
  'tenant-landlord',
  'Tenant / Landlord',
  'किरायेदार / मकान मालिक',
  'Security deposit recovery, eviction notices, rent agreement disputes, and Model Tenancy Act compliance.',
  'सिक्योरिटी डिपॉजिट वापसी, बेदखली नोटिस और किराया अनुबंध विवाद।',
  array['Model Tenancy Act, 2021', 'State Rent Control Acts'],
  499, 9, true
),
(
  'corporate-startup',
  'Corporate / Startup',
  'कॉर्पोरेट और स्टार्टअप',
  'Founders agreements, MSME delayed payment recovery, vendor contracts, IP/trademark, and ROC compliance.',
  'फाउंडर्स एग्रीमेंट, एमएसएमई बकाया वसूली, अनुबंध और ट्रेडमार्क।',
  array['Companies Act, 2013', 'MSMED Act, 2006', 'Indian Contract Act, 1872'],
  999, 10, true
),
(
  'cheque-bounce',
  'Cheque Bounce',
  'चेक बाउंस (धारा 138)',
  '15-day statutory legal notice, Section 138 NI Act complaint filing, and summary recovery proceedings.',
  '15-दिवसीय कानूनी नोटिस, एनआई एक्ट धारा 138 शिकायत और वसूली कार्यवाही।',
  array['Negotiable Instruments Act, 1881 (Sec 138)'],
  599, 11, true
),
(
  'others',
  'Others',
  'अन्य कानूनी मामले',
  'RTI applications, Lok Adalat settlements, affidavits, name change, succession certificates, and general queries.',
  'आरटीआई आवेदन, लोक अदालत, शपथ पत्र, उत्तराधिकार प्रमाणपत्र और सामान्य परामर्श।',
  array['RTI Act, 2005', 'Indian Succession Act, 1925'],
  499, 12, true
)
on conflict (slug) do update set
  title_en = excluded.title_en,
  title_hi = excluded.title_hi,
  description_en = excluded.description_en,
  description_hi = excluded.description_hi,
  key_statutes = excluded.key_statutes,
  starting_fee = excluded.starting_fee,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;
