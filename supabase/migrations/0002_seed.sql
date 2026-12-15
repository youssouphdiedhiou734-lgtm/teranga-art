-- TERANGA ART — données de DÉMONSTRATION (fictives, signalées is_demo = true)
-- Photos : Unsplash (licence Unsplash, usage libre). Aucun avis client ni certification inventés.

-- ───────── Réglages du site ─────────
insert into public.site_settings (key, value) values
  ('theme',        '{"active": "foret"}'),
  ('shipping',     '{"home_fee": 2500, "free_from": 75000, "pickup_address": "Atelier TERANGA ART, Ziguinchor (adresse de démonstration)"}'),
  ('announcement', '{"text": "Livraison offerte à Ziguinchor dès 75 000 FCFA · Paiement Wave, Orange Money (simulation) ou à la livraison", "enabled": true}'),
  ('contact',      '{"email": "contact@teranga-art.demo", "phone": "+221 00 000 00 00", "address": "Ziguinchor, Sénégal", "whatsapp": "221000000000"}')
on conflict (key) do update set value = excluded.value;

-- ───────── Extensions disponibles (CR4-I4) ─────────
insert into public.extensions (slug, name, description, version, is_installed, is_active, installed_at) values
  ('newsletter',       'Newsletter',             'Formulaire d''inscription à la lettre d''information dans le pied de page.', '1.0.0', true,  true,  now()),
  ('whatsapp-button',  'Bouton WhatsApp',        'Bouton flottant permettant aux clients de contacter la boutique sur WhatsApp.', '1.0.0', false, false, null),
  ('promo-countdown',  'Compte à rebours promo', 'Bandeau avec compte à rebours pour mettre en avant une opération promotionnelle.', '1.0.0', false, false, null),
  ('cookie-consent',   'Bandeau cookies',        'Bandeau d''information sur les cookies avec consentement.', '1.0.0', false, false, null)
on conflict (slug) do nothing;

-- ───────── Catégories ─────────
insert into public.categories (name, slug, description, image_url, position) values
  ('Vêtements et mode',              'vetements-mode',         'Robes, ensembles et chemises taillés dans le wax et les tissus d''Afrique de l''Ouest.', 'https://images.unsplash.com/photo-1709809081557-78f803ce93a0', 1),
  ('Sacs et maroquinerie',           'sacs-maroquinerie',      'Cuir travaillé à la main et vannerie tressée.', 'https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6', 2),
  ('Bijoux et accessoires',          'bijoux-accessoires',     'Perles, cuir et métal : des parures porteuses d''histoire.', 'https://images.unsplash.com/photo-1756792339487-d044709b27f2', 3),
  ('Décoration et maison',           'decoration-maison',      'Poterie, vannerie et objets du quotidien façonnés par des artisans.', 'https://images.unsplash.com/photo-1597696929736-6d13bed8e6a8', 4),
  ('Artisanat traditionnel',         'artisanat-traditionnel', 'Masques, sculptures et instruments du patrimoine africain.', 'https://images.unsplash.com/photo-1769181613534-a4336671f8e1', 5),
  ('Chaussures',                     'chaussures',             'Sandales en cuir et fibres naturelles.', 'https://images.unsplash.com/photo-1613662632164-7f2b081a5b46', 6),
  ('Tissus et textiles',             'tissus-textiles',        'Coupons de wax et textiles imprimés.', 'https://images.unsplash.com/photo-1768212565424-efa3a3852b81', 7),
  ('Apothicaire et produits naturels','apothicaire',           'Karité, huiles et savons issus de savoir-faire locaux.', 'https://images.unsplash.com/photo-1775210603565-37cc9269326f', 8);

insert into public.categories (name, slug, parent_id, position)
select v.name, v.slug, c.id, v.pos from (values
  ('Femme',                  'femme',               'vetements-mode',         1),
  ('Homme',                  'homme',               'vetements-mode',         2),
  ('Sacs à main en cuir',    'sacs-cuir',           'sacs-maroquinerie',      1),
  ('Sacs tressés',           'sacs-tresses',        'sacs-maroquinerie',      2),
  ('Colliers',               'colliers',            'bijoux-accessoires',     1),
  ('Bracelets et boucles',   'bracelets-boucles',   'bijoux-accessoires',     2),
  ('Poterie et céramique',   'poterie',             'decoration-maison',      1),
  ('Vannerie',               'vannerie',            'decoration-maison',      2),
  ('Masques et sculptures',  'masques-sculptures',  'artisanat-traditionnel', 1),
  ('Instruments',            'instruments',         'artisanat-traditionnel', 2),
  ('Sandales',               'sandales',            'chaussures',             1),
  ('Tissu wax',              'tissu-wax',           'tissus-textiles',        1),
  ('Soins naturels',         'soins-naturels',      'apothicaire',            1),
  ('Savons',                 'savons',              'apothicaire',            2)
) as v(name, slug, parent, pos)
join public.categories c on c.slug = v.parent;

-- ───────── Produits ─────────
with p(name, slug, ref, cat, price, compare_at, stock, featured, age_days, descr, imgs) as (values
  ('Robe longue wax « Saloum »', 'robe-longue-wax-saloum', 'TA-VET-001', 'femme', 28000, null::int, 8, true, 3,
   'Robe longue fluide coupée dans un wax aux motifs géométriques. Taille ajustable par lien à la taille, doublure légère en coton.',
   array['photo-1696962678565-bee84e6b9cb6','photo-1795557625327-1e9d091cdcd6']),
  ('Robe midi wax « Casamance »', 'robe-midi-wax-casamance', 'TA-VET-002', 'femme', 24000, 30000, 6, false, 10,
   'Robe midi évasée aux couleurs vives, idéale pour les cérémonies comme pour le quotidien. Coton imprimé.',
   array['photo-1709809081557-78f803ce93a0','photo-1796050349565-90143115ebe4']),
  ('Ensemble wax « Ziguinchor »', 'ensemble-wax-ziguinchor', 'TA-VET-003', 'femme', 32000, null, 4, false, 1,
   'Ensemble deux pièces haut et jupe en wax imprimé. Coupe moderne, finitions réalisées à la main par une couturière.',
   array['photo-1784160053635-424cf07f567c']),
  ('Chemise homme « Gorée »', 'chemise-homme-goree', 'TA-VET-004', 'homme', 18000, null, 10, false, 20,
   'Chemise homme manches longues, col classique, empiècements en tissu imprimé. Coton respirant.',
   array['photo-1764593008195-87ca871d72bd']),
  ('Cabas en cuir « Thiès »', 'cabas-cuir-thies', 'TA-SAC-001', 'sacs-cuir', 35000, null, 5, true, 6,
   'Grand cabas en cuir de vachette tanné végétal, cousu main. Poche intérieure zippée.',
   array['photo-1598532163257-ae3c6b2524b6','photo-1600857062241-98e5dba7f214']),
  ('Sacoche en cuir « Kaolack »', 'sacoche-cuir-kaolack', 'TA-SAC-002', 'sacs-cuir', 27000, 32000, 3, false, 14,
   'Sacoche à bandoulière réglable, boucles en laiton. Format pratique pour le quotidien.',
   array['photo-1605733513597-a8f8341084e6']),
  ('Sac tressé « Palmeraie »', 'sac-tresse-palmeraie', 'TA-SAC-003', 'sacs-tresses', 15000, null, 12, true, 4,
   'Sac en fibres végétales tressées à la main, anses en cuir. Léger et résistant.',
   array['photo-1524679813234-66a389fe1a42','photo-1789675136012-b3755f0c34ca']),
  ('Panier-sac « Sandaga »', 'panier-sac-sandaga', 'TA-SAC-004', 'sacs-tresses', 12000, null, 9, false, 25,
   'Panier-sac coloré tressé selon une technique traditionnelle, parfait pour le marché ou la plage.',
   array['photo-1768734836548-5be5fd6ef617']),
  ('Collier de perles « Diola »', 'collier-perles-diola', 'TA-BIJ-001', 'colliers', 9500, null, 15, true, 8,
   'Collier en perles de verre et accents dorés, monté à la main. Fermoir en métal doré.',
   array['photo-1719862056552-b9de4f843beb']),
  ('Collier tricolore « Teranga »', 'collier-tricolore-teranga', 'TA-BIJ-002', 'colliers', 7500, 9000, 20, false, 30,
   'Collier de perles rouges, jaunes et vertes. Un hommage coloré à l''hospitalité sénégalaise.',
   array['photo-1629481995102-ff98d306dd8a']),
  ('Parure turquoise « Lac Rose »', 'parure-turquoise-lac-rose', 'TA-BIJ-003', 'bracelets-boucles', 14000, null, 7, false, 2,
   'Parure de colliers et bracelets en perles turquoise et nacrées, à porter seuls ou superposés.',
   array['photo-1756792339487-d044709b27f2']),
  ('Boucles d''oreilles cuir « Sahel »', 'boucles-oreilles-cuir-sahel', 'TA-BIJ-004', 'bracelets-boucles', 5000, null, 18, false, 40,
   'Boucles d''oreilles légères en cuir découpé à la main, crochets hypoallergéniques.',
   array['photo-1573227890085-12ab5d68a170']),
  ('Vase en céramique « Bandia »', 'vase-ceramique-bandia', 'TA-DEC-001', 'poterie', 16000, null, 6, true, 12,
   'Vase en céramique aux tons terre, tourné et émaillé à la main. Chaque pièce est unique.',
   array['photo-1597696929736-6d13bed8e6a8']),
  ('Bols en terre cuite « Ndiaye »', 'bols-terre-cuite-ndiaye', 'TA-DEC-002', 'poterie', 8000, null, 14, false, 18,
   'Lot de bols en terre cuite pour servir ou décorer. Finition mate naturelle.',
   array['photo-1772453609632-2f4aa857f56e']),
  ('Panier en osier « Sine »', 'panier-osier-sine', 'TA-DEC-003', 'vannerie', 11000, null, 10, false, 7,
   'Panier de rangement en osier tressé, solide et décoratif.',
   array['photo-1455669175216-9017c9b02fc6','photo-1601330862030-1e08c703ac04']),
  ('Corbeille tressée « Fouta »', 'corbeille-tressee-fouta', 'TA-DEC-004', 'vannerie', 9000, null, 0, false, 35,
   'Corbeille en fibres naturelles, idéale pour les fruits ou les plantes.',
   array['photo-1586802005224-03286636cbca']),
  ('Masque sculpté « Ancêtre »', 'masque-sculpte-ancetre', 'TA-ART-001', 'masques-sculptures', 45000, null, 2, true, 5,
   'Masque en bois dur sculpté à la main, patine sombre. Objet décoratif de collection.',
   array['photo-1621419203897-20b66b98d495']),
  ('Trio de masques « Gardiens »', 'trio-masques-gardiens', 'TA-ART-002', 'masques-sculptures', 85000, null, 1, false, 9,
   'Ensemble de trois masques en bois sculpté, à suspendre. Pièces uniques.',
   array['photo-1769181613534-a4336671f8e1']),
  ('Statuette « Le Penseur »', 'statuette-le-penseur', 'TA-ART-003', 'masques-sculptures', 38000, null, 3, false, 22,
   'Statuette en bois représentant un personnage assis, sculptée dans une seule pièce de bois.',
   array['photo-1696586904897-aa8590c88f92']),
  ('Djembé artisanal « Sabar »', 'djembe-artisanal-sabar', 'TA-ART-004', 'instruments', 55000, 62000, 4, true, 11,
   'Djembé en bois massif creusé à la main, peau tendue par cordage. Son chaud et profond.',
   array['photo-1692303365672-3f04586f5deb']),
  ('Sandales en cuir « Touba »', 'sandales-cuir-touba', 'TA-CHA-001', 'sandales', 15000, null, 11, false, 13,
   'Sandales plates en cuir naturel, semelle cousue. Disponibles en plusieurs pointures sur demande.',
   array['photo-1613662632164-7f2b081a5b46']),
  ('Sandales tressées « Saly »', 'sandales-tressees-saly', 'TA-CHA-002', 'sandales', 13500, null, 0, false, 28,
   'Sandales à brides tressées en cuir, confortables pour l''été.',
   array['photo-1585120824848-8a5cd41493d2']),
  ('Coupon wax « Soleil d''Afrique » (6 yards)', 'coupon-wax-soleil-afrique', 'TA-TIS-001', 'tissu-wax', 12000, null, 25, false, 16,
   'Coupon de wax de 6 yards (environ 5,5 m) aux motifs éclatants, pour la confection de vêtements.',
   array['photo-1768212565424-efa3a3852b81','photo-1768212565426-58b089b6386d']),
  ('Coupon wax « Papillons » (6 yards)', 'coupon-wax-papillons', 'TA-TIS-002', 'tissu-wax', 10500, 12500, 17, false, 4,
   'Coupon de wax imprimé de motifs de papillons. Coton 100 %.',
   array['photo-1784123476742-de48239d2fb0']),
  ('Beurre de karité brut', 'beurre-karite-brut', 'TA-APO-001', 'soins-naturels', 4500, null, 30, false, 19,
   'Beurre de karité non raffiné, pour le soin de la peau et des cheveux. Pot de 250 g.',
   array['photo-1573812461383-e5f8b759d12e']),
  ('Savons artisanaux (lot de 3)', 'savons-artisanaux-lot-3', 'TA-APO-002', 'savons', 6000, null, 22, true, 2,
   'Trois savons saponifiés à froid, parfums naturels. Fabrication artisanale.',
   array['photo-1775210603565-37cc9269326f','photo-1781080922537-7d5338f96e95']),
  ('Huile de baobab', 'huile-baobab', 'TA-APO-003', 'soins-naturels', 7000, null, 13, false, 26,
   'Huile végétale de baobab, nourrissante pour la peau et les cheveux. Flacon de 100 ml.',
   array['photo-1758524151962-00518785b26c'])
),
ins as (
  insert into public.products (name, slug, reference, description, price, compare_at_price, stock,
                               category_id, is_published, is_featured, is_demo, created_at, updated_at)
  select p.name, p.slug, p.ref,
         p.descr || E'\n\nProduit de démonstration — données fictives.',
         p.price, p.compare_at, p.stock, c.id, true, p.featured, true,
         now() - make_interval(days => p.age_days), now()
    from p join public.categories c on c.slug = p.cat
  returning id, slug
)
insert into public.product_images (product_id, url, alt, position)
select ins.id,
       'https://images.unsplash.com/' || img.photo,
       p.name,
       img.ord - 1
  from ins
  join p on p.slug = ins.slug
  cross join lateral unnest(p.imgs) with ordinality as img(photo, ord);

-- ───────── Pages de contenu (CR4-I3 : modifiables dans l'admin) ─────────
insert into public.pages (title, slug, excerpt, content, is_published, show_in_footer) values
  ('Nos artisans', 'nos-artisans', 'Le savoir-faire derrière chaque pièce.',
   E'TERANGA ART travaille avec des ateliers de tisserands, de maroquiniers, de potiers et de sculpteurs.\n\nChaque pièce est fabriquée à la main, en petites séries.\n\n(Contenu de démonstration.)',
   true, true)
on conflict (slug) do nothing;
