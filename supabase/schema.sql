create table admins(user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;
create function is_admin() returns boolean language sql security definer set search_path=public as
$$select exists(select 1 from admins where user_id=auth.uid())$$;

create table profiles(id uuid primary key default gen_random_uuid(), full_name text not null, headline text, intro text, about text, email text, photo_url text[] default '{}', resume_url text[] default '{}', closing text, updated_at timestamptz default now());
alter table profiles enable row level security;
create policy read on profiles for select using(true);
create policy admin on profiles for all using(is_admin()) with check(is_admin());

do $$ declare t text; begin
foreach t in array array['skills','projects','experiences','education','certificates','research','achievements','social_links'] loop
 execute format('create table %I(id uuid primary key default gen_random_uuid(), title text not null, subtitle text, category text, date_label text, description text, url text, media text[] default ''{}'', caption text, sort_order int default 0, published boolean default false, created_at timestamptz default now(), updated_at timestamptz default now())',t);
 execute format('create index on %I(published,sort_order)',t);
 execute format('alter table %I enable row level security',t);
 execute format('create policy read on %I for select using(published)',t);
 execute format('create policy admin on %I for all using(is_admin()) with check(is_admin())',t);
end loop; end $$;
alter table projects add tech text, add status text, add github_url text, add docs_url text, add video_url text;

create function touch() returns trigger language plpgsql as $$begin new.updated_at=now(); return new; end$$;
do $$ declare t text; begin
foreach t in array array['profiles','skills','projects','experiences','education','certificates','research','achievements','social_links'] loop
 execute format('create trigger touch before update on %I for each row execute function touch()',t);
end loop; end $$;

create table contact_messages(id uuid primary key default gen_random_uuid(), name text not null check(length(name)<=100), email text not null check(length(email)<=200), message text not null check(length(message)<=3000), created_at timestamptz default now());
alter table contact_messages enable row level security;
create policy send on contact_messages for insert with check(true);
create policy admin on contact_messages for all using(is_admin()) with check(is_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('media','media',true,20971520,array['image/jpeg','image/png','image/webp','application/pdf','video/mp4']);
create policy media_admin on storage.objects for all using(bucket_id='media' and is_admin()) with check(bucket_id='media' and is_admin());

insert into profiles(full_name,headline) values('Gene Kenneth Conol','IT Instructor | Full-Stack Developer | Technology Enthusiast');
