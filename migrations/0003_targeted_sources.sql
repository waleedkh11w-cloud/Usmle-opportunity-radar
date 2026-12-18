INSERT OR IGNORE INTO sources(name,category,feed_url) VALUES
 ('NRMP Match news','USMLE','https://www.nrmp.org/about/news/'),
 ('Yale international visiting electives','USCE','https://medicine.yale.edu/md-program/visiting-students/international/'),
 ('Stanford international visiting student program','USCE','https://med.stanford.edu/visiting-clerkships/international.html'),
 ('IFMSA SCORE research exchanges','Research','https://ifmsa.org/standing-committees/research-exchanges/'),
 ('IFMSA International Team calls','Leadership','https://ifmsa.org/teams/'),
 ('HEC Pakistan foreign-funded scholarships','Scholarships','https://www.hec.gov.pk/english/scholarshipsgrants/lao/pages/default.aspx'),
 ('USEFP Fulbright degree (non-clinical study)','Scholarships','https://usefp.org/scholarships/fulbright-degree.cfm'),
 ('UEG Week abstract submission','Conferences','https://ueg.eu/week/programme/abstract-submission'),
 ('AMA Research Challenge','Conferences','https://www.ama-assn.org/membership/events/ama-research-challenge'),
 ('WHO Academy learning opportunities','Medical education','https://www.who.int/about/who-academy');
INSERT OR IGNORE INTO source_watch(feed_url,kind)
 SELECT feed_url,'page' FROM sources WHERE feed_url IN (
 'https://www.nrmp.org/about/news/',
 'https://medicine.yale.edu/md-program/visiting-students/international/',
 'https://med.stanford.edu/visiting-clerkships/international.html',
 'https://ifmsa.org/standing-committees/research-exchanges/',
 'https://ifmsa.org/teams/',
 'https://www.hec.gov.pk/english/scholarshipsgrants/lao/pages/default.aspx',
 'https://usefp.org/scholarships/fulbright-degree.cfm',
 'https://ueg.eu/week/programme/abstract-submission',
 'https://www.ama-assn.org/membership/events/ama-research-challenge',
 'https://www.who.int/about/who-academy');
UPDATE source_watch SET kind='listing' WHERE feed_url IN (
 'https://www.usmle.org/announcements',
 'https://www.ecfmg.org/news/',
 'https://www.nrmp.org/about/news/');
