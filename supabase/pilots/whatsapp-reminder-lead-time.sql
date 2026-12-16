-- Local development only. Apply the settings migration and piloto.sql before this script.
-- Link each fictional pilot shop to its corresponding shop in the local settings database.
-- Use NEXO_WHATSAPP_PILOT_ENABLE_SEND=false to check the timing in simulation.

begin;

alter table nexo_whatsapp_reminder_pilot.barbershops
    add column if not exists settings_barbershop_id uuid
    references public.barbershops(id) on delete set null;

update nexo_whatsapp_reminder_pilot.barbershops as pilot_shop
set settings_barbershop_id = shop.id
from public.barbershops as shop
where pilot_shop.id = '4a9611cf-6cf5-46d1-a177-c46d4812ab11'::uuid
  and pilot_shop.settings_barbershop_id is null
  and shop.id = '1ffea225-f2f8-4db7-9124-2859c7f8b97f'::uuid;

create or replace view nexo_whatsapp_reminder_pilot.due_appointments
with (security_invoker = true)
as
select a.id, a.starts_at, s.name, s.timezone_name, a.client_name, a.service_name, a.barber_name
from nexo_whatsapp_reminder_pilot.appointments as a
join nexo_whatsapp_reminder_pilot.barbershops as s on s.id = a.barbershop_id
left join public.barbershop_whatsapp_reminder_settings as settings
    on settings.barbershop_id = s.settings_barbershop_id
cross join lateral (
    select a.starts_at - make_interval(mins => coalesce(settings.lead_minutes, 30)) as send_at
) as schedule
where a.status = 'confirmed'
  and schedule.send_at > statement_timestamp() - interval '1 minute'
  and schedule.send_at <= statement_timestamp();

revoke all on nexo_whatsapp_reminder_pilot.due_appointments from public, anon, authenticated;
grant select on nexo_whatsapp_reminder_pilot.due_appointments to service_role;

-- PostgreSQL requires one UPDATE privilege for a row lock. Keep scheduling fields read-only.
grant update (id) on nexo_whatsapp_reminder_pilot.appointments to service_role;

create or replace function public.claim_whatsapp_reminder_pilot(p_mode text)
returns uuid
language sql
set search_path = ''
as $$
    insert into nexo_whatsapp_reminder_pilot.deliveries as existing (appointment_id, starts_at, mode)
    select due.id, due.starts_at, p_mode
    from nexo_whatsapp_reminder_pilot.due_appointments as due
    where p_mode in ('simulation', 'test')
      and not exists (
          select 1 from nexo_whatsapp_reminder_pilot.deliveries as d
          where d.appointment_id = due.id and d.starts_at = due.starts_at and d.mode = p_mode
            and d.status <> 'skipped'
      )
    order by due.starts_at, due.id
    limit 1
    on conflict (appointment_id, starts_at, mode) do update
    set id = excluded.id, status = 'reserved', reserved_at = excluded.reserved_at, finished_at = null
    where existing.status = 'skipped'
    returning id;
$$;

create or replace function public.authorize_whatsapp_reminder_pilot(p_delivery_id uuid)
returns table (
    barbershop_name text, timezone_name text, client_name text,
    service_name text, barber_name text, starts_at timestamptz
)
language sql
set search_path = ''
as $$
    with eligible as (
        select due.*
        from nexo_whatsapp_reminder_pilot.deliveries as reserved
        join nexo_whatsapp_reminder_pilot.appointments as a on a.id = reserved.appointment_id
        join nexo_whatsapp_reminder_pilot.due_appointments as due
            on due.id = a.id and due.starts_at = a.starts_at
        where reserved.id = p_delivery_id
          and reserved.starts_at = a.starts_at
          and a.status = 'confirmed'
        for share of a
    )
    update nexo_whatsapp_reminder_pilot.deliveries as d
    set status = 'sending'
    from eligible as a
    where d.id = p_delivery_id and d.status = 'reserved'
    returning a.name, a.timezone_name, a.client_name, a.service_name, a.barber_name, a.starts_at;
$$;

revoke all on function public.claim_whatsapp_reminder_pilot(text),
    public.authorize_whatsapp_reminder_pilot(uuid) from public, anon, authenticated;
grant execute on function public.claim_whatsapp_reminder_pilot(text),
    public.authorize_whatsapp_reminder_pilot(uuid) to service_role;

notify pgrst, 'reload schema';
commit;
