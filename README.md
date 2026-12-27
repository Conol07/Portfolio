# Portfolio and admin CMS

## 1. Supabase
1. Create a project at supabase.com.
2. SQL Editor: run `supabase/schema.sql` once (tables, security rules, storage bucket).
3. Authentication > Sign In / Providers: turn OFF "Allow new users to sign up".
4. Authentication > Users > Add user: your email and a strong password (auto-confirm).
5. SQL Editor, to make that account the only admin:
   `insert into admins select id from auth.users where email='YOUR_EMAIL';`

## 2. Run locally (Node.js 20 or newer)
    cp .env.example .env.local   # paste Project URL and anon/publishable key
    npm install
    npm run dev                  # http://localhost:3000 and /admin/login
Never put the service_role or secret key in this project.

## 3. GitHub
Create an empty repository, then:

    git init && git add . && git commit -m "Portfolio"
    git branch -M main
    git remote add origin https://github.com/USERNAME/REPO.git
    git push -u origin main

## 4. Vercel
Add New > Project > import the repository. Add the two variables from `.env.example`, then Deploy.
Send your teacher the `.vercel.app` address.

## Before sharing
- In Admin, fill in Profile and set each item to Published.
- Check: a draft is hidden, /admin redirects when signed out, an upload survives a reload, the contact form reaches Messages.

## Notes
- Uploads are limited to 20 MB; use YouTube or Vimeo for long videos.
- Uploaded files are reachable by anyone who has the link, even on drafts.
# Portfolio
