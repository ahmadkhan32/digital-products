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
