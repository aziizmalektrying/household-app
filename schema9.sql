-- Part 9: Settings features — themes, permissions, simplified mode, wall tabs
alter table families add column if not exists permissions jsonb not null default
  '{"assign":{"member":false,"assistant":false},"shared":{"member":true,"assistant":false}}'::jsonb;

alter table memberships add column if not exists theme_hue text not null default 'teal';
alter table memberships add column if not exists theme_mode text not null default 'auto';
alter table memberships add column if not exists calendar_font_px int not null default 10;
alter table memberships add column if not exists colors jsonb not null default '{}'::jsonb;
alter table memberships add column if not exists simple_mode boolean not null default false;
alter table memberships add column if not exists pins text[] not null default '{}';
alter table memberships add column if not exists wall_tabs text[] not null default array['cal','cart'];
alter table memberships add column if not exists child_cal boolean not null default false;

-- Managers need to be able to update other members' role/wall_tabs/display_name within their own family.
drop policy if exists members_update on memberships;
create policy members_update on memberships for update
  using (user_id = auth.uid() or is_manager(family_id))
  with check (user_id = auth.uid() or is_manager(family_id));
