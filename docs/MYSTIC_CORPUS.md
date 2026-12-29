# Dream_OS · corpus de interpretación onírica
`app/data/mystic_corpus.json` reúne 25 fuentes de tradición, textos y catálogos, con 48 fichas de aplicación simbólica escritas específicamente para la app. Cada fuente tiene tradición, tipo, URL, localizador, fecha de consulta y resumen propio; cada ficha contiene etiquetas, una analogía y una pregunta. El corpus original de 146 registros permanece intacto. Los textos clásicos se distinguen de testimonios de líneas espirituales y de investigaciones descriptivas; una lectura no confirma una predicción ni una presencia externa. Algunas fuentes históricas contienen creencias que no se convierten en hechos en la app.

La búsqueda online consulta Wikipedia por motivos canónicos, Wikisource para referencias textuales y Open Library para pistas bibliográficas. No envía relato, nombres, respuestas ni asociaciones a buscadores. Los resultados sin texto completo se marcan como pistas, no citas leídas. No se guarda ningún relato remoto; el proveedor de IA recibe el relato solo con elección explícita.

## Ingesta y ampliación
`python scripts/ingest_mystic.py <PDF/TXT/MD> --title ... --tradition ... --locator ... --rights ... --output <archivo privado nuevo>.json` prepara candidatos por párrafos y páginas, extrae PDFs de texto con pdftotext, deduplica por SHA-256 y registra procedencia. No realiza OCR, no incluye PDFs en Git ni publica el resultado. Revisar cada ficha, redactar una síntesis propia, comprobar permisos y referencias, agregar etiquetas de `oneiric.js`, y pasar el validador antes de publicarla. En una traducción moderna no copiar pasajes extensos; emplear resúmenes propios y enlaces. Los sueños personales nunca forman parte del corpus público.

La siguiente ampliación puede incorporar materiales aportados por Manu después de identificar sus derechos y revisar el contenido. No se presupone que todo PDF privado sea publicable.

## Ampliación 4.0.6 · 29/12/2026
Se contrastaron seis textos primarios en ediciones enlazadas; 11 analogías editoriales nuevas (no traducciones ni afirmaciones de las obras).
- Corpus Hermeticum IV: copa, conocimiento y atención interior; G.R.S. Mead, 1906.
- Platón, República VII 514–516: caverna, sombras y tránsito hacia la luz; no tratado de sueños.
- Aristóteles, Sobre los sueños y Sobre la adivinación por sueños: percepción, emociones, lucidez y discernimiento; traducciones de J. I. Beare.
- Talmud babilónico, Berakhot 55b: pluralidad interpretativa y preocupaciones de vigilia; tradición rabínica.
- Zhuangzi VI: transformación y relación con los ciclos vitales; traducción James Legge.
Las URL, el localizador y la síntesis original se registran en el JSON. Las referencias muestran por separado corpus, contexto recuperado y pistas bibliográficas no leídas. No se combinan tradiciones como doctrina universal.
