-- UrbanNexCart v4 staging bridge. Run as a trusted owner in a fresh Supabase project.
-- Preserves the existing account IDs, hash format and order data. No access from browser roles.
begin;
create schema if not exists unc_private;
revoke all on schema unc_private from public,anon,authenticated;
create table if not exists unc_private.manifest(
 singleton boolean primary key default true check(singleton), revision bigint not null default 0,
 payload jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
insert into unc_private.manifest(singleton) values(true) on conflict do nothing;
create table if not exists unc_private.professions(id smallint primary key check(id between 1 and 35), label text unique not null);
insert into unc_private.professions(id,label) values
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
on conflict(id) do update set label=excluded.label;
create table if not exists unc_private.account(
 user_id text primary key, handle text unique not null, email text unique,
 kind text check(kind in ('buyer','seller','both')), email_type text check(email_type in ('personal','organization')),
 state text, seller_state text, verified_ms bigint, public_name text,
 entity text, organization text, other_role text,
 check(kind is null or email is not null),
 check(entity not in ('agency','company') or nullif(trim(organization),'') is not null)
);
create table if not exists unc_private.user_profession(
 user_id text references unc_private.account on delete cascade,
 profession_id smallint references unc_private.professions, ordinal integer not null,
 primary key(user_id,profession_id), unique(user_id,ordinal)
);
create table if not exists unc_private.staff_assignment(
 user_id text references unc_private.account on delete cascade primary key,
 staff_role text not null check(staff_role in ('moderator','support','content'))
);
revoke all on all tables in schema unc_private from public,anon,authenticated;
alter table unc_private.manifest enable row level security;
alter table unc_private.professions enable row level security;
alter table unc_private.account enable row level security;
alter table unc_private.user_profession enable row level security;
alter table unc_private.staff_assignment enable row level security;
create or replace function public.unc_read() returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('version',revision,'data',payload || jsonb_build_object('userProfessionalRoles',
 (select coalesce(jsonb_agg(jsonb_build_object('userId',user_id,'roleId',profession_id::text) order by ordinal),'[]'::jsonb)
 from unc_private.user_profession))) from unc_private.manifest where singleton;
$$;
create or replace function public.unc_write(expected bigint, data jsonb) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if jsonb_typeof(data->'users') is distinct from 'array' then raise exception 'Users array required'; end if;
 update unc_private.manifest set payload=data-'userProfessionalRoles',revision=revision+1,updated_at=now()
 where singleton and revision=expected;
 if not found then return false; end if;
 -- Transactional refresh of these derived pilot indexes only. Original Blob is never written.
 delete from unc_private.account;
 insert into unc_private.account(user_id,handle,email,kind,email_type,state,seller_state,verified_ms,public_name,entity,organization,other_role)
 select u->>'id',lower(u->>'name'),lower(nullif(u->>'email','')),u->>'accountType',nullif(u#>>'{identity,emailType}',''),u->>'status',u->>'sellerStatus',
 (u->>'verifiedAt')::bigint,u#>>'{identity,displayName}',u#>>'{identity,entity}',u#>>'{identity,organization}',nullif(trim(u#>>'{identity,otherRole}'),'')
 from jsonb_array_elements(data->'users') u;
 insert into unc_private.staff_assignment select u->>'id',u->>'staffRole' from jsonb_array_elements(data->'users') u where coalesce(u->>'staffRole','')<>'';
 insert into unc_private.user_profession select r->>'userId',(r->>'roleId')::smallint,n from jsonb_array_elements(data->'userProfessionalRoles') with ordinality as t(r,n);
 if exists(select 1 from unc_private.account a where kind in('seller','both') and not exists(select 1 from unc_private.user_profession p where p.user_id=a.user_id)) then raise exception 'Seller needs profession'; end if;
 if exists(select 1 from unc_private.account join unc_private.user_profession using(user_id) where profession_id=35 and other_role is null) then raise exception 'Describe Other'; end if;
 return true;
end $$;
revoke execute on function public.unc_read(),public.unc_write(bigint,jsonb) from public,anon,authenticated;
grant execute on function public.unc_read(),public.unc_write(bigint,jsonb) to service_role;
commit;
