create schema if not exists nexo_internal;
revoke all on schema nexo_internal from public, anon, authenticated;

create table public.walk_in_sales (
    id uuid primary key default gen_random_uuid(),
    barbershop_id uuid not null references public.barbershops(id),
    barber_id uuid not null references public.barbers(id),
    service_id uuid not null references public.services(id),
    service_name text not null,
    price numeric not null check (price >= 0 and price < 'Infinity'::numeric),
    client_name text,
    whatsapp text,
    service_date date not null,
    service_time time not null,
    created_by uuid not null default auth.uid() references public.profiles(id),
    created_at timestamptz not null default now()
);

create index walk_in_sales_agenda_idx
    on public.walk_in_sales (barber_id, service_date, service_time, id);

create index walk_in_sales_client_idx
    on public.walk_in_sales (whatsapp, created_at desc)
    where whatsapp is not null and client_name is not null;

create function nexo_internal.set_walk_in_sale_details()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    if not isfinite(new.service_date)
       or new.service_date + new.service_time > statement_timestamp() at time zone 'America/Chihuahua' then
        raise exception 'Service date and time must be in the past or present' using errcode = '22007';
    end if;

    select b.barbershop_id into new.barbershop_id
    from public.barbers as b
    where b.id = new.barber_id and b.active;

    if new.barbershop_id is null then
        raise exception 'An active barber linked to a barbershop is required' using errcode = '23514';
    end if;

    select s.name, coalesce(bs.price_override, s.price)
    into new.service_name, new.price
    from public.services as s
    left join public.barber_services as bs
        on bs.service_id = s.id and bs.barber_id = new.barber_id and bs.active
    where s.id = new.service_id and s.active;

    if new.price is null then
        raise exception 'An active service with a price is required' using errcode = '23514';
    end if;

    new.client_name := nullif(btrim(new.client_name), '');
    new.whatsapp := nullif(btrim(new.whatsapp), '');
    return new;
end;
$$;

revoke all on function nexo_internal.set_walk_in_sale_details() from public, anon, authenticated;

create trigger set_walk_in_sale_details
before insert on public.walk_in_sales
for each row execute function nexo_internal.set_walk_in_sale_details();

alter table public.walk_in_sales enable row level security;
revoke all on public.walk_in_sales from public, anon, authenticated;
grant select on public.walk_in_sales to authenticated;
grant insert (id, barber_id, service_id, client_name, whatsapp, service_date, service_time)
    on public.walk_in_sales to authenticated;

create policy "Staff read walk-in sales in their shop"
on public.walk_in_sales for select to authenticated
using (
    exists (
        select 1 from public.profiles as p
        where p.id = (select auth.uid())
          and p.active
          and p.barbershop_id = walk_in_sales.barbershop_id
          and (p.role = 'partner' or (p.role = 'barber' and p.barber_id = walk_in_sales.barber_id))
    )
);

create policy "Staff record walk-in sales in their shop"
on public.walk_in_sales for insert to authenticated
with check (
    created_by = (select auth.uid())
    and exists (
        select 1 from public.profiles as p
        where p.id = (select auth.uid())
          and p.active
          and p.barbershop_id = walk_in_sales.barbershop_id
          and (p.role = 'partner' or (p.role = 'barber' and p.barber_id = walk_in_sales.barber_id))
    )
);
