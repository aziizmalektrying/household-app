-- Part 10: Push notifications (real alerts to the phone, even when the app is closed)
-- Run this AFTER schema9.sql.

-- 1) Where we store each device's push subscription (one row per device that enabled notifications)
create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references memberships(id) on delete cascade,
  family_id uuid not null references families(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table push_subscriptions enable row level security;

create policy push_sub_insert on push_subscriptions for insert
  with check (member_id in (select id from memberships where user_id = auth.uid()));
create policy push_sub_select on push_subscriptions for select
  using (member_id in (select id from memberships where user_id = auth.uid()) or is_manager(family_id));
create policy push_sub_delete on push_subscriptions for delete
  using (member_id in (select id from memberships where user_id = auth.uid()));

-- 2) pg_net lets Postgres make an HTTP call (to our Edge Function) from a trigger.
create extension if not exists pg_net;

-- 3) A small settings table so the trigger functions know the Edge Function's URL and
--    a shared secret (so random people on the internet can't trigger pushes).
--    >>> Replace the two placeholder values below with your real project ref and a secret
--    >>> you make up yourself (any long random string), THEN run this file.
create table if not exists app_config (key text primary key, value text not null);
insert into app_config(key, value) values
  ('edge_base_url', 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/notify'),
  ('edge_secret', 'REPLACE-WITH-A-LONG-RANDOM-SECRET')
on conflict (key) do nothing;

create or replace function call_notify(payload jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_url text; v_secret text;
begin
  select value into v_url from app_config where key = 'edge_base_url';
  select value into v_secret from app_config where key = 'edge_secret';
  if v_url is null or v_url like 'https://YOUR-PROJECT-REF%' then return; end if;
  perform net.http_post(
    url := v_url,
    headers := jsonb_build_object('Content-Type','application/json','x-notify-secret', v_secret),
    body := payload
  );
end;
$$;

-- 4) Trigger: push immediately when a task/event/note gets assigned to someone.
create or replace function trg_notify_assigned()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'INSERT' and array_length(new.assigned_to,1) > 0)
     or (tg_op = 'UPDATE' and new.assigned_to is distinct from old.assigned_to and array_length(new.assigned_to,1) > 0)
  then
    perform call_notify(jsonb_build_object('type','assigned','entry_id', new.id));
  end if;
  return new;
end;
$$;
drop trigger if exists on_entry_assigned on entries;
create trigger on_entry_assigned after insert or update on entries
  for each row execute function trg_notify_assigned();

-- 5) Trigger: push when a cart item is marked ordered.
create or replace function trg_notify_ordered()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.ordered = true and (old.ordered is distinct from new.ordered) then
    perform call_notify(jsonb_build_object('type','ordered','cart_item_id', new.id));
  end if;
  return new;
end;
$$;
drop trigger if exists on_cartitem_ordered on cart_items;
create trigger on_cartitem_ordered after update on cart_items
  for each row execute function trg_notify_ordered();

-- 6) Daily reminders (warranty / maintenance due soon) via pg_cron, once a day at 08:00 UTC.
create extension if not exists pg_cron;
select cron.schedule(
  'daily-reminders',
  '0 8 * * *',
  $$select call_notify(jsonb_build_object('type','daily'))$$
);
