# Kartikey Clinic — Windows और Android Setup

यह गाइड **मौजूदा GitHub और Supabase प्रोजेक्ट** के लिए है। नया Supabase Project या दूसरा GitHub Repository न बनाएँ।

## 1. Windows पर आवश्यक टूल

- Node.js 22 LTS
- Git for Windows
- Visual Studio Code

इंस्टॉल के बाद PowerShell/VS Code Terminal में जाँचें:

```powershell
node --version
npm --version
git --version
```

## 2. मौजूदा Repository डाउनलोड करें

```powershell
git clone -b production-nextjs-migration https://github.com/vinodsharma4063-source/kartikey-physio-opd.git
cd kartikey-physio-opd
npm install
```

अगर Repository पहले से PC पर है, नया clone न बनाएँ। पहले `git status` और `git pull` से उसी working copy को sync करें। एक समय में एक ही PC पर बदलाव करें।

## 3. Environment Variables

`.env.example` की कॉपी बनाकर उसका नाम `.env.local` रखें। उसमें मौजूदा Supabase Project URL और publishable/anon key की पुष्टि करें। `PORTAL_TOKEN_SECRET` केवल server-side secret है; इसे लंबी random value दें। WhatsApp variables फिलहाल खाली रह सकते हैं।

- `.env.local` को GitHub पर कभी commit/push न करें।
- Supabase service-role key को Browser/client code या `NEXT_PUBLIC_*` variable में कभी न रखें।
- इस repository के वर्तमान env नाम `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` और `PORTAL_TOKEN_SECRET` हैं। पुराने निर्देशों के `PORTAL_HMAC_SECRET` नाम को बिना code change के न जोड़ें।

## 4. Database और Owner Login

यह ऐप पहले से जुड़े Supabase Project के लिए तैयार है। नया project बनाना या migrations को अंधाधुंध दोबारा चलाना सही नहीं है।

पहले Supabase Dashboard में सही Project ID की पुष्टि करें। फिर Supabase CLI उपलब्ध होने पर:

```powershell
npx supabase login
npx supabase link --project-ref YOUR_EXISTING_PROJECT_REF
npx supabase migration list
```

Migration list को repository के `supabase/migrations/` से मिलाएँ। केवल pending migrations लागू करें और उससे पहले database backup लें। इस गाइड को पढ़ने भर से कोई migration अपने-आप apply नहीं होती।

Owner user Supabase Authentication में बनाया जाता है। Profile table में मौजूदा schema के अनुसार `user_id`, `full_name`, `role` (owner/staff) का उपयोग होता है। उदाहरण (केवल सही Auth UID और Owner authorization के बाद):

```sql
insert into public.user_profiles (user_id, full_name, role)
values ('AUTH-USER-UUID', 'Dr. Vinod Sharma', 'owner');
```

Clinic qualification और registration display `src/lib/clinic.ts` में कॉन्फ़िगर हैं; इन्हें `user_profiles` में मौजूद न होने वाले columns में insert न करें।

## 5. Local Verification

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

फिर `http://localhost:3000/login` खोलें। वास्तविक patient data पर परीक्षण करने से पहले test patient/authorized test workflow इस्तेमाल करें। E2E परीक्षण के लिए `npm run test:e2e` उपलब्ध है।

## 6. Online Hosting और Data Sync

Vercel पर इसी private GitHub repository और सही branch को जोड़ें। Environment variables Vercel Project Settings में server-side scope सहित सही नामों से सेट करें। Supabase Auth में live HTTPS domain को Site URL और Redirect URLs में जोड़ें।

PC और Android दोनों एक ही HTTPS live URL और Supabase database उपयोग करेंगे। इसलिए दोनों में patient, visit और payment records एक ही खाते में sync होंगे। अलग-अलग local database बनाने की जरूरत नहीं है।

## 7. Windows पर Install

1. Chrome या Microsoft Edge में live HTTPS clinic URL खोलें।
2. Login करें।
3. Browser menu में **Install this site as an app** चुनें।
4. चाहें तो Start Menu/Taskbar पर Pin करें।

## 8. Android पर Install

1. Chrome में वही live HTTPS clinic URL खोलें।
2. Login करें।
3. Chrome menu में **Install app** या **Add to Home screen** चुनें।
4. Home screen पर app icon से खोलें।

यह PWA install है—signed standalone Windows `.exe` या Android `.apk` नहीं।

## 9. Offline और Backup की जरूरी सीमा

- Offline page केवल network न होने की सूचना देता है। Patient records, billing या payments offline save/sync नहीं होते।
- मरीजों का निजी डेटा सुरक्षा के लिए service worker cache में नहीं रखा जाता।
- Owner account से JSON backup डाउनलोड करें और अलग सुरक्षित स्थान पर रखें।
- Backup Preview केवल file validation/counts/duplicate check करता है; जब तक सुरक्षित transactional Restore पूरा न हो, पुराने backup को import न करें।
- Live deployment के बाद Android और Windows दोनों पर login, patient creation, session, payment, PDF, reports और backup की acceptance testing जरूरी है।

## 10. Git Sync नियम

काम शुरू करने से पहले `git pull`; काम पूरा होने पर commit और push। दूसरे PC पर आगे बढ़ने से पहले pull करें। एक ही समय में दोनों PCs पर एक ही branch में बदलाव न करें।
