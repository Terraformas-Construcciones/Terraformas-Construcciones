-- Opcional. El portafolio del sitio se lee de src/data/proyectos.ts para que funcione aunque la base esté pausada.
-- Esta tabla queda lista para cuando el portafolio se administre desde el panel.
insert into public.projects (slug, titulo, tipo, estilo, ciudad, area, rango_inversion, descripcion, materiales, publicado) values
('casa-campestre', 'Casas campestres Lote 82B', 'obra', 'contemporaneo', 'Por confirmar', 175.48, 'Por confirmar', 'Dos viviendas gemelas en condominio campestre.', 'Piedra, vidrio, estructura elevada', true)
on conflict (slug) do nothing;
