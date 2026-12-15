-- Durcissement suite à l'analyse de sécurité Supabase (advisors)
-- Fonction de trigger : jamais appelable via l'API
revoke execute on function public.handle_new_user() from public, anon, authenticated;
-- Statistiques : réservées aux utilisateurs connectés (et contrôle is_staff dans la fonction)
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
-- is_admin / is_staff / current_role_name restent exécutables : ils sont utilisés par les politiques RLS
-- et ne révèlent que le rôle de l'appelant lui-même.
-- place_order / simulate_payment : exécutables par les utilisateurs connectés, volontairement
-- (prix recalculés et propriété de la commande vérifiés dans la fonction).
