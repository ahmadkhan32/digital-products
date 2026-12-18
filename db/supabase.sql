-- Optional PostgreSQL target. Apply to an isolated database before moving traffic.
begin;
create schema if not exists urbannexcart;
revoke all on schema urbannexcart from public;
set local search_path to urbannexcart;
create table if not exists users (
 id uuid primary key,
 username text not null unique check (username=lower(username)),
 display_name text not null,
 email text unique check (email=lower(email)),
 email_type text check (email_type in ('personal','organization')),
 email_verified_at timestamptz,
 account_type text not null check (account_type in ('buyer','seller','both')),
 legacy boolean not null default false,
 accepted_at timestamptz,
 password_salt text,
 password_digest text,
 google_subject text unique,
 check (legacy or (email is not null and accepted_at is not null)),
 check (email_verified_at is null or email is not null)
);
create table if not exists user_profiles (
 user_id uuid primary key references users on delete cascade,
 classification text check (classification in ('Individual','Freelancer','Company','Agency','Organization')),
 organization_name text,
 country text, years smallint check (years between 0 and 80),
 bio text, skills text, portfolio_url text, github text, linkedin text,
 check (classification not in ('Company','Agency','Organization') or length(trim(coalesce(organization_name,'')))>=2)
);
create table if not exists professional_roles (
 id smallint primary key, label text unique not null, active boolean not null default true
);
create table if not exists user_professional_roles (
 user_id uuid references users on delete cascade,
 professional_role_id smallint references professional_roles,
 other_role text,
 primary key (user_id,professional_role_id),
 check (case when professional_role_id=35 then length(trim(coalesce(other_role,''))) between 2 and 60 else other_role is null end)
);
create index if not exists role_lookup on user_professional_roles(professional_role_id,user_id);
create table if not exists user_system_roles (
 user_id uuid references users on delete cascade,
 permission_group text check (permission_group in ('buyer','seller','moderator','administrator','support','editor')),
 assigned_by uuid references users, assigned_at timestamptz not null default now(),
 primary key (user_id,permission_group)
);
-- A deferred check lets a transaction replace all role links without a transient failure.
create or replace function check_seller_roles() returns trigger language plpgsql
set search_path=urbannexcart,pg_temp as $$
declare target uuid;
begin
 if tg_table_name='users' then target:=new.id;
 else target:=old.user_id;
 end if;
 perform 1 from users where id=target and account_type in ('both','seller') and not legacy for update;
 if found and not exists(select 1 from user_professional_roles where user_id=target)
 then raise exception 'A seller must have a professional role';
 end if;
 return null;
end $$;
drop trigger if exists require_seller_role on users;
create constraint trigger require_seller_role after insert or update on users
deferrable initially deferred for each row execute function check_seller_roles();
drop trigger if exists retain_seller_role on user_professional_roles;
create constraint trigger retain_seller_role after delete or update on user_professional_roles
deferrable initially deferred for each row execute function check_seller_roles();
revoke all on all tables in schema urbannexcart from public;
commit;
-- Generated with node scripts/seed-roles.mjs
insert into urbannexcart.professional_roles (id,label) values
(1,'Full-Stack Developer'),
(2,'Frontend Developer'),
(3,'Backend Developer'),
(4,'MERN Stack Developer'),
(5,'MEAN Stack Developer'),
(6,'React Developer'),
(7,'Next.js Developer'),
(8,'Node.js Developer'),
(9,'PHP Developer'),
(10,'Laravel Developer'),
(11,'WordPress Developer'),
(12,'Shopify Developer'),
(13,'Python Developer'),
(14,'Java Developer'),
(15,'Mobile App Developer'),
(16,'Flutter Developer'),
(17,'Android Developer'),
(18,'iOS Developer'),
(19,'AI / Machine Learning Developer'),
(20,'AI Automation Specialist'),
(21,'SaaS Developer'),
(22,'Software Engineer'),
(23,'UI/UX Designer'),
(24,'Graphic Designer'),
(25,'Web Designer'),
(26,'Database Developer'),
(27,'DevOps Engineer'),
(28,'Cybersecurity Specialist'),
(29,'SEO Specialist'),
(30,'Digital Marketing Specialist'),
(31,'Automation Developer'),
(32,'No-Code / Low-Code Developer'),
(33,'Technical Writer'),
(34,'Software Product Creator'),
(35,'Other')
on conflict (id) do update set label=excluded.label;
-- Supabase service-only RPCs. Run after 001_accounts.sql and roles.sql.
begin;
create table if not exists urbannexcart.revision (
 singleton boolean primary key default true check(singleton),
 version bigint not null default 0, extras jsonb not null default '{}'
);
insert into urbannexcart.revision(singleton) values (true) on conflict do nothing;
create table if not exists urbannexcart.records (
 kind text not null check(kind in ('users','products','orders','requests','buyerRequests','reports')),
 id uuid not null, pos integer not null, payload jsonb not null,
 primary key(kind,id),check (id=(payload->>'id')::uuid)
);
alter table urbannexcart.records enable row level security;
alter table urbannexcart.revision enable row level security;
alter table urbannexcart.users enable row level security;
alter table urbannexcart.user_profiles enable row level security;
alter table urbannexcart.user_professional_roles enable row level security;
alter table urbannexcart.user_system_roles enable row level security;
alter table urbannexcart.professional_roles enable row level security;
revoke all on schema urbannexcart from public,anon,authenticated;
revoke all on all tables in schema urbannexcart from public,anon,authenticated;

create or replace function public.uc_read()
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('version',version,'data',
 '{"users":[],"products":[],"orders":[],"requests":[],"buyerRequests":[],"reports":[]}'::jsonb || extras || coalesce((select jsonb_object_agg(kind,items) from
 (select kind,jsonb_agg(payload order by pos) items from urbannexcart.records group by kind) x),'{}'::jsonb)
 || jsonb_build_object('userProfessionalRoles',coalesce((
 select jsonb_agg(jsonb_build_object('userId',user_id,'professionalRoleId',professional_role_id) order by user_id,professional_role_id)
 from urbannexcart.user_professional_roles),'[]'::jsonb)))
 from urbannexcart.revision where singleton
$$;

create or replace function public.uc_write(expected bigint, body jsonb)
returns bigint language plpgsql security definer set search_path='' as $$
declare n bigint; bucket text;
begin
 if jsonb_typeof(body) is distinct from 'object' then raise exception 'Missing data'; end if;
 update urbannexcart.revision set version=version+1,
  extras=body-array['users','products','orders','requests','buyerRequests','reports','userProfessionalRoles']
  where singleton and version=expected returning version into n;
 if not found then return -1; end if;
 if expected=0 and exists(select from urbannexcart.users) then raise exception 'Use a clean destination'; end if;
 foreach bucket in array array['users','products','orders','requests','buyerRequests','reports'] loop
   if jsonb_typeof(body->bucket) is distinct from 'array' then raise exception 'Incomplete data'; end if;
   delete from urbannexcart.records where kind=bucket and not exists(
     select from jsonb_array_elements(body->bucket) v where (v->>'id')::uuid=records.id);
   insert into urbannexcart.records as r (kind,id,pos,payload)
     select bucket,(v->>'id')::uuid,ord,v from jsonb_array_elements(body->bucket) with ordinality as a(v,ord)
     on conflict(kind,id) do update set pos=excluded.pos,payload=excluded.payload
       where r.payload is distinct from excluded.payload or r.pos<>excluded.pos;
 end loop;
 if jsonb_typeof(body->'userProfessionalRoles') is distinct from 'array' then raise exception 'Missing roles'; end if;
 delete from urbannexcart.users u where not exists(select from urbannexcart.records r where r.kind='users' and r.id=u.id);
 insert into urbannexcart.users (id,username,display_name,email,email_type,email_verified_at,account_type,legacy,accepted_at,password_salt,password_digest,google_subject)
 select id,p->>'name',coalesce(p->>'displayName',p->>'name'),nullif(p->>'email',''),nullif(p->>'emailType',''),
   to_timestamp((p->>'emailVerifiedAt')::double precision/1000),coalesce(p->>'accountType','both'),
   (p->>'acceptedAt') is null,to_timestamp((p->>'acceptedAt')::double precision/1000),p->>'salt',p->>'digest',p->>'sub'
 from (select id,payload p from urbannexcart.records where kind='users') x
 on conflict(id) do update set username=excluded.username,display_name=excluded.display_name,email=excluded.email,email_type=excluded.email_type,
  email_verified_at=excluded.email_verified_at,account_type=excluded.account_type,legacy=excluded.legacy,accepted_at=excluded.accepted_at,
  password_salt=excluded.password_salt,password_digest=excluded.password_digest,google_subject=excluded.google_subject;
 insert into urbannexcart.user_profiles(user_id,classification,organization_name,country,years,bio,skills,portfolio_url,github,linkedin)
 select id,nullif(p->>'classification',''),p->>'organizationName',p->>'country',nullif(p->>'years','')::smallint,
  p->>'bio',p->>'skills',p->>'portfolioUrl',p->>'github',p->>'linkedin'
 from (select id,payload->'profile' p from urbannexcart.records where kind='users') x
 on conflict(user_id) do update set classification=excluded.classification,organization_name=excluded.organization_name,country=excluded.country,
  years=excluded.years,bio=excluded.bio,skills=excluded.skills,portfolio_url=excluded.portfolio_url,github=excluded.github,linkedin=excluded.linkedin;
 delete from urbannexcart.user_professional_roles;
 insert into urbannexcart.user_professional_roles(user_id,professional_role_id,other_role)
 select (v->>'userId')::uuid,(v->>'professionalRoleId')::smallint,
   case when v->>'professionalRoleId'='35' then (select payload->>'otherRole' from urbannexcart.records where kind='users' and id=(v->>'userId')::uuid) end
 from jsonb_array_elements(body->'userProfessionalRoles') v;
 return n;
end $$;
revoke all on function public.uc_read(),public.uc_write(bigint,jsonb) from public,anon,authenticated;
grant execute on function public.uc_read(),public.uc_write(bigint,jsonb) to service_role;
commit;
