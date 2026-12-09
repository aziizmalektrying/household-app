-- Part 8: columns needed for Warranties and Maintenance (matching the demo's exact fields)
alter table entries add column if not exists recur_months int;
alter table entries add column if not exists remind_days int;
alter table entries add column if not exists maint_cat text;
alter table entries add column if not exists maint_history jsonb not null default '[]'::jsonb;
alter table entries add column if not exists maint_due date;
