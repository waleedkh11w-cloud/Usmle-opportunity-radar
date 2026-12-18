CREATE TABLE IF NOT EXISTS opportunity_tracking (opportunity_id INTEGER PRIMARY KEY, saved INTEGER NOT NULL DEFAULT 0, applied INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO sources(name,category,feed_url) VALUES
 ('APPNA central news and upcoming events','Networking','https://appna.org/'),
 ('APPNA event calendars','Networking','https://appna.org/appna-calendars/'),
 ('APPNA Young Physicians Committee','Networking','https://appnaacademy.org/ypc-committee/'),
 ('APPNA Academy of Medicine','Medical education','https://appnaacademy.org/'),
 ('APPNA Academy courses','Medical education','https://appnaacademy.org/courses/'),
 ('RMCAANA upcoming events','Networking','https://rmcdocs.org/events/'),
 ('RMCAANA observership program','USCE','https://rmcdocs.org/project/observership-program/'),
 ('RMCAANA scholarships and alumni news','Scholarships','https://rmcdocs.org/'),
 ('RMU APPNA events','Networking','https://rmur.edu.pk/appna/'),
 ('RMU North America alumni association','Networking','https://rmur.edu.pk/rmcaana/'),
 ('ACP student membership and networking','Networking','https://www.acponline.org/membership/medical-students'),
 ('ACP IMG chapter opportunities','Networking','https://www.acponline.org/about-acp/acp-global-engagement/global-engagement-update/global-engagement-communications-archive/november-2026/get-involved-locally-opportunities-for-international-medical-graduates'),
 ('AMA IMG meetings and webinars','Networking','https://www.ama-assn.org/member-groups-sections/international-medical-graduates-section-imgs/international-medical-5'),
 ('AAPI Scholars IMG network (eligibility varies)','Networking','https://www.aapischolars.org/'),
 ('Digestive Disease Week abstract submissions','Conferences','https://ddw.org/presenters/submit-an-abstract/'),
 ('AAMC research and training opportunities','Research','https://students-residents.aamc.org/research-and-training-opportunities/research-and-training-opportunities'),
 ('WHO Global Internship Programme','Leadership','https://www.who.int/careers/internship-programme'),
 ('Bluesky: APPNA / Pakistani physician network','Networking','https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=APPNA&sort=latest&limit=25'),
 ('Bluesky: IMG networking and mentorship','Networking','https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=IMG+mentorship&sort=latest&limit=25'),
 ('Bluesky: US clinical experience','USCE','https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=USMLE+observership&sort=latest&limit=25'),
 ('Bluesky: Medical student research','Research','https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=medical+student+research+opportunity&sort=latest&limit=25');
INSERT OR IGNORE INTO source_watch(feed_url,kind) VALUES
 ('https://appna.org/','network'),
 ('https://appna.org/appna-calendars/','page'),
 ('https://appnaacademy.org/ypc-committee/','page'),
 ('https://appnaacademy.org/','network'),
 ('https://appnaacademy.org/courses/','page'),
 ('https://rmcdocs.org/events/','network'),
 ('https://rmcdocs.org/project/observership-program/','page'),
 ('https://rmcdocs.org/','network'),
 ('https://rmur.edu.pk/appna/','page'),
 ('https://rmur.edu.pk/rmcaana/','page'),
 ('https://www.acponline.org/membership/medical-students','page'),
 ('https://www.acponline.org/about-acp/acp-global-engagement/global-engagement-update/global-engagement-communications-archive/november-2026/get-involved-locally-opportunities-for-international-medical-graduates','page'),
 ('https://www.ama-assn.org/member-groups-sections/international-medical-graduates-section-imgs/international-medical-5','page'),
 ('https://www.aapischolars.org/','page'),
 ('https://ddw.org/presenters/submit-an-abstract/','page'),
 ('https://students-residents.aamc.org/research-and-training-opportunities/research-and-training-opportunities','page'),
 ('https://www.who.int/careers/internship-programme','page'),
 ('https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=APPNA&sort=latest&limit=25','bluesky'),
 ('https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=IMG+mentorship&sort=latest&limit=25','bluesky'),
 ('https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=USMLE+observership&sort=latest&limit=25','bluesky'),
 ('https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=medical+student+research+opportunity&sort=latest&limit=25','bluesky');
INSERT OR IGNORE INTO opportunities(title,category,priority,organisation,source_name,url,description,fingerprint) VALUES
 ('APPNA Winter Meeting — Islamabad, Peshawar & Karachi (17–24 Dec 2026)','Networking','High','APPNA','APPNA','https://appna.org/appna-winter-meeting-2026/','Official event schedule: Islamabad 17–19 December, Peshawar 20–21 December, Karachi 22–24 December. Check remaining sessions, registration and availability directly. Event dates are not application deadlines.','a9ac034327717d648ae1a3f65a349da4dc3c732109951a6bc5c21db92eea6683'),
 ('RMU × APPNA × RMCAANA scientific program (21–23 December)','Networking','High','Rawalpindi Medical University','Rawalpindi Medical University','https://rmur.edu.pk/appna/','RMU''s official announcement describes workshops, research and innovation, and career counselling in Rawalpindi. Confirm exact year, timetable and student attendance with RMU before travelling.','640d2b7e73d5fae78d20387e7f370d4d9110cbeb907de91d935ea33229d18c2f'),
 ('RMCAANA Spring 2027 retreat — dates to be announced','Networking','Medium','RMCAANA','RMCAANA','https://rmcdocs.org/events/','North American alumni networking event listed by RMCAANA. Dates and eligibility have not been announced. Check the event page.','ff59b432c7f8670da2b91cdb4fb126def05fa52366117e071a1707ac0ff1aee9'),
 ('RMCAANA US observership program — graduates','USCE','Medium','RMCAANA','RMCAANA','https://rmcdocs.org/project/observership-program/','For Rawalpindi Medical College graduates, clinical exposure and mentorship. A centralized application portal is being developed. Confirm availability and eligibility directly.','2209746395b8d0ffda0084feff748f26e025e240c65afb0bbbb51ae09d47cc02'),
 ('APPNA Young Physicians Committee — mentorship and observership pathways','Networking','Medium','APPNA Academy of Medicine','APPNA Academy of Medicine','https://appnaacademy.org/ypc-committee/','A route to professional connections and residency guidance for medical students and early-career physicians. Check current program calls and contact details.','58d6a8c198a9724bd446bf52d6378549c93f46cecb92a0bc5f52955a29329992');

INSERT OR IGNORE INTO sources(name,category,feed_url) VALUES
 ('LinkedIn public indexed posts','Networking','https://api.search.brave.com/res/v1/web/search?q=site%3Alinkedin.com%2Fposts%2F+%28APPNA+OR+USMLE+OR+IMG%29+%28mentorship+OR+observership+OR+webinar+OR+research%29&freshness=pw&count=10'),
 ('Instagram public indexed posts','Networking','https://api.search.brave.com/res/v1/web/search?q=site%3Ainstagram.com+%28APPNA+OR+USMLE+OR+IMG%29+%28mentorship+OR+observership+OR+conference+OR+research%29&freshness=pw&count=10'),
 ('Facebook public indexed posts','Networking','https://api.search.brave.com/res/v1/web/search?q=site%3Afacebook.com+%28APPNA+OR+USMLE+OR+IMG%29+%28mentorship+OR+observership+OR+webinar+OR+conference%29&freshness=pw&count=10'),
 ('Reddit public indexed posts','Networking','https://api.search.brave.com/res/v1/web/search?q=site%3Areddit.com+%28USMLE+OR+IMGreddit%29+%28mentorship+OR+observership+OR+research+opportunity%29&freshness=pw&count=10'),
 ('Open web physician networking','Networking','https://api.search.brave.com/res/v1/web/search?q=%28APPNA+OR+RMCAANA+OR+international+medical+graduates%29+%28mentorship+OR+networking+OR+webinar+OR+observership+OR+conference%29&freshness=pw&count=10');
INSERT OR IGNORE INTO source_watch(feed_url,kind) VALUES
 ('https://api.search.brave.com/res/v1/web/search?q=site%3Alinkedin.com%2Fposts%2F+%28APPNA+OR+USMLE+OR+IMG%29+%28mentorship+OR+observership+OR+webinar+OR+research%29&freshness=pw&count=10','websearch'),
 ('https://api.search.brave.com/res/v1/web/search?q=site%3Ainstagram.com+%28APPNA+OR+USMLE+OR+IMG%29+%28mentorship+OR+observership+OR+conference+OR+research%29&freshness=pw&count=10','websearch'),
 ('https://api.search.brave.com/res/v1/web/search?q=site%3Afacebook.com+%28APPNA+OR+USMLE+OR+IMG%29+%28mentorship+OR+observership+OR+webinar+OR+conference%29&freshness=pw&count=10','websearch'),
 ('https://api.search.brave.com/res/v1/web/search?q=site%3Areddit.com+%28USMLE+OR+IMGreddit%29+%28mentorship+OR+observership+OR+research+opportunity%29&freshness=pw&count=10','websearch'),
 ('https://api.search.brave.com/res/v1/web/search?q=%28APPNA+OR+RMCAANA+OR+international+medical+graduates%29+%28mentorship+OR+networking+OR+webinar+OR+observership+OR+conference%29&freshness=pw&count=10','websearch');
