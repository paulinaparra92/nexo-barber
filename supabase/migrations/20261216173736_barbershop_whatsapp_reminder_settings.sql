create table public.barbershop_whatsapp_reminder_settings (
    barbershop_id uuid primary key references public.barbershops(id) on delete cascade,
    lead_minutes smallint not null default 30 check (lead_minutes in (30, 60, 120))
);

alter table public.barbershop_whatsapp_reminder_settings enable row level security;

revoke all on public.barbershop_whatsapp_reminder_settings from public, anon, authenticated, service_role;
grant select, insert, update on public.barbershop_whatsapp_reminder_settings to authenticated;
grant select on public.barbershop_whatsapp_reminder_settings to service_role;

create policy "Active partners manage reminder settings for their barbershop"
on public.barbershop_whatsapp_reminder_settings for all to authenticated
using (
    exists (
        select 1
        from public.profiles as p
        where p.id = (select auth.uid())
          and p.active
          and p.role = 'partner'
          and p.barbershop_id = barbershop_whatsapp_reminder_settings.barbershop_id
    )
)
with check (
    exists (
        select 1
        from public.profiles as p
        where p.id = (select auth.uid())
          and p.active
          and p.role = 'partner'
          and p.barbershop_id = barbershop_whatsapp_reminder_settings.barbershop_id
    )
);

insert into public.barbershop_whatsapp_reminder_settings (barbershop_id, lead_minutes)
select id, 60
from public.barbershops
where id = '1ffea225-f2f8-4db7-9124-2859c7f8b97f'::uuid
on conflict (barbershop_id) do nothing;

notify pgrst, 'reload schema';
