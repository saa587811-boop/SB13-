-- NYX AI INFINITY: registre central des modules et de leur avancement.
-- Les mises à jour sont réservées au backend Render via la clé service_role.
create table if not exists public.nyx_module_registry (
  module_code text primary key,
  name text not null,
  domain text not null,
  description text not null default '',
  planned boolean not null default true,
  developed boolean not null default false,
  connected boolean not null default false,
  tested boolean not null default false,
  evidence jsonb not null default '{}'::jsonb,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint nyx_module_status_order check (
    (not tested or connected) and
    (not connected or developed) and
    (not developed or planned)
  )
);
alter table public.nyx_module_registry enable row level security;
-- No client policies: only the trusted Render service-role backend may read/write.
insert into public.nyx_module_registry
  (module_code,name,domain,description,planned,developed,connected,tested,evidence)
values
 ('NYX-CORE','NYX AI CORE','Intelligence','Cœur et interface centrale NYX AI.',true,true,false,false,'{"code":"ghost-bus/backend/server.js","note":"Le backend est présent ; les clés moteurs et tests de bout en bout restent à vérifier."}'),
 ('NYX-ENGINE-MANAGER','NYX ENGINE MANAGER','Intelligence','Orchestration multi-moteurs et bascule entre fournisseurs.',true,true,false,false,'{"code":"ghost-bus/backend/nyx-engine-manager.js","note":"Adaptateurs présents ; fournisseurs externes non confirmés comme configurés."}'),
 ('GHOST-TRANSPORT','GHOST BUS TRANSPORT','Mobilité','Interface de mobilité, préparation de trajet et signalements.',true,true,false,false,'{"code":"ghost-bus/www/index.html","note":"Interface présente ; flux opérateurs officiels non raccordés."}'),
 ('GHOST-REPORTS','GHOST BUS REPORTS','Mobilité','Enregistrement des signalements de bus fantôme.',true,true,false,false,'{"code":"ghost-bus/backend/server.js","note":"Route présente ; migration et secrets Supabase à configurer."}'),
 ('GHOST-GPS-HISTORY','GHOST GPS HISTORY','Mobilité','Historique des observations GPS soumises par les utilisateurs.',true,true,false,false,'{"code":"ghost-bus/backend/server.js","note":"Route présente ; aucune télémétrie opérateur automatique confirmée."}'),
 ('SUPABASE-AUTH','SUPABASE AUTH','Infrastructure','Authentification Supabase raccordée au backend Render.',true,true,false,false,'{"code":"ghost-bus/www/supabase-auth.js","note":"Code présent ; URL et clé publique de démonstration à remplacer, secrets Render à configurer."}'),
 ('NYX-GEO','NYX GEO','Géospatial','Cartographie et données géographiques.',true,false,false,false,'{"note":"Travaux GEO référencés dans les PR ; intégration dans cette branche et tests à confirmer."}'),
 ('NYX-SEARCH','NYX SEARCH INFINITY','Recherche','Recherche documentaire et multi-sources.',true,false,false,false,'{"note":"Présent au catalogue des travaux antérieurs ; présence dans cette branche non vérifiée."}'),
 ('GRAPHENE-SHIELD','NYX GRAPHENE SHIELD','Sécurité','Contrôles de sécurité et protections applicatives.',true,false,false,false,'{"note":"Code de sécurité présent dans les travaux du dépôt ; audit et tests de bout en bout à confirmer."}')
on conflict (module_code) do nothing;
