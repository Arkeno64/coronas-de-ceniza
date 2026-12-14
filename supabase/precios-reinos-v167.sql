-- Precios de reinos (Emiliano 2026-12-14). Ganar una partida de 10 días o más da 40 créditos (10 + 30).
-- Umbral = 20 victorias, Gigantes y Tritones = 15, el resto = 10.
update public.shop_items set cost = case id
  when 'reino:umbral' then 800
  when 'reino:gigante' then 600
  when 'reino:triton' then 600
  else 400 end
where id in ('reino:umbral', 'reino:troll', 'reino:gnomo', 'reino:hada', 'reino:centauro', 'reino:triton', 'reino:gigante');
select id, cost, active from public.shop_items where kind = 'reino' order by cost desc, id;
