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
