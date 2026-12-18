CREATE TABLE IF NOT EXISTS source_watch (
 feed_url TEXT PRIMARY KEY,
 kind TEXT NOT NULL DEFAULT 'feed',
 content_hash TEXT,
 last_checked TEXT,
 last_error TEXT
);
CREATE TABLE IF NOT EXISTS radar_state (
 key TEXT PRIMARY KEY,
 value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS scan_log (
 id INTEGER PRIMARY KEY CHECK(id=1),
 last_run TEXT,
 checked INTEGER DEFAULT 0,
 added INTEGER DEFAULT 0,
 errors TEXT DEFAULT '[]'
);
INSERT OR IGNORE INTO scan_log(id) VALUES(1);
INSERT OR IGNORE INTO sources(name,category,feed_url) VALUES
 ('USMLE announcements','USMLE','https://www.usmle.org/announcements'),
 ('ECFMG news','USMLE','https://www.ecfmg.org/news/'),
 ('Johns Hopkins visiting research and clinical electives','Research','https://www.hopkinsmedicine.org/som/offices/registrars/visiting-md/'),
 ('Weill Cornell international electives','USCE','https://international.weill.cornell.edu/visiting-international-students'),
 ('UIC international visiting students','USCE','https://medicine.uic.edu/education/international-education/international-visiting-students/'),
 ('AAMC VSLO','USCE','https://students-residents.aamc.org/visiting-student-learning-opportunities/visiting-student-learning-opportunities-vslo'),
 ('IFMSA events and trainings','Networking','https://ifmsa.org/events-trainings/'),
 ('ACP national abstract competition','Conferences','https://www.acponline.org/membership/residents/competitions-awards/acp-national-abstract-competitions'),
 ('NIH funding notices (eligibility varies)','Scholarships','https://grants.nih.gov/grants/guide/newsfeed/fundingopps.xml'),
 ('AMA student leadership','Leadership','https://www.ama-assn.org/medical-students/succeed-medical-school/medical-student-leadership-opportunities'),
 ('IFMSA student exchanges','Medical education','https://ifmsa.org/student-exchange-program/');
INSERT OR IGNORE INTO source_watch(feed_url,kind)
 SELECT feed_url, CASE WHEN feed_url LIKE '%.xml' THEN 'feed' ELSE 'page' END
 FROM sources WHERE name IN ('USMLE announcements','ECFMG news','Johns Hopkins visiting research and clinical electives','Weill Cornell international electives','UIC international visiting students','AAMC VSLO','IFMSA events and trainings','ACP national abstract competition','NIH funding notices (eligibility varies)','AMA student leadership','IFMSA student exchanges');
