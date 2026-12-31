# Relevo — vigia-enfermeria

Para arrancar una sesión: lee primero el `RELEVO.md` de vigia-core (estado común) y luego esto.

**31/12/2026: núcleo v0.30.0** (spec 006, historia 5; D173-D184 del núcleo): el aviso de una plaza que se puede pedir dice en una línea 💶 qué tipo de plaza es y cuánto se cobra. El panel dice lo mismo, con la frase de la que sale. Lo aprobó Laureano después de ver los avisos («Publícala»).
- **De dónde sale la cifra**: de las bases o del anuncio. Si no la dan y la plaza es del SERMAS o del personal laboral de la Comunidad, de la tabla oficial del BOCM, con su año. La de 2027 sale hacia el 9 de febrero, y se cambia a mano (`MANTENIMIENTO.md` §9 del núcleo).
- **Lee también las bases que enlaza la web del Colegio**, como las del Banco de España.
- **No llegan más mensajes**: 85 antes y 85 después, con los 84 días guardados.
- **Por comprobar**, en las cinco convocatorias siguientes: que la cifra es el sueldo. **Si sale mal una sola, se quitan las cifras** y se quedan el tipo de plaza y el enlace.

**29/12/2026: núcleo v0.29.0** (D169-D172 del núcleo). Hoy no cambia ningún aviso. Si ePreselec o los portales de Renfe, Correos o Navantia fallan unos días, al volver se leen desde la última vez que se leyeron. Un portal nuevo se mirará entero.
- **Comprobado** en los dailies del 30 y el 31/12: no llegó ninguna oferta vieja.

**28/12/2026, [daily](https://github.com/tragabytes/vigia-enfermeria/actions/runs/52252615575) leído: bien.** Sin novedades. Las 15 fuentes se leyeron sin errores, también AENA, que estaba en mantenimiento.
- **Un recordatorio**: la oposición de la Comunidad, que acaba hoy. Es solo para aprobados, y así lo dice.
- **Cerrada la spec 003 del núcleo** (solo trabajo fijo y, en lo privado, solo empresa final): desde el 18/12 no ha llegado ningún aviso de ePreselec ni ningún contrato temporal suelto. Hacia el 18/1/2027 se mira otra vez ([`tasks.md`](https://github.com/tragabytes/vigia-core/blob/main/specs/003-fijo-y-empresa-final/tasks.md)).

**Pendiente de analizar con Laureano** (28/12): callar una convocatoria queda aparcado ([spec 008 del núcleo](https://github.com/tragabytes/vigia-core/blob/main/specs/008-callar-un-proceso/spec.md)): la oposición de la Comunidad, 53 de los 80 avisos de seis meses que no eran de ePreselec, se sigue avisando. Portales de empresas, organismos e InfoJobs no se confirman. Medido en la [spec 007 del núcleo](https://github.com/tragabytes/vigia-core/blob/main/specs/007-proximas-mejoras/resultados.md).

**26/12/2026: núcleo v0.27.4** (D158 del núcleo): el ISCIII ya no se lee. Su web rechaza a GitHub desde el 23/12 por la tarde, y Laureano lo desactivó. En ocho meses no dio ningún aviso; lo que publique en el BOE sigue llegando.
- **Lo que se pierde**: si abre una bolsa y solo la anuncia en su web, el bot no se entera.

**26/12/2026: núcleo v0.27.3** (D154-D157 del núcleo): el correo de una avería dice en el asunto qué fuente es, y no «Fuentes averiadas (1)». Ni el panel ni los avisos cambian.
- Trae también la v0.27.2 (D153), que aquí no cambia nada.

**24/12/2026, última hora: núcleo v0.27.1** (D150-D152 del núcleo): si el BOCM escribe recortada una dirección larga, la IA lee la entera. Es el arreglo de los enlaces cortados de docencia, y aquí solo cambia la versión.
- **Ninguno estaba mal**: mirados uno a uno, el 24/12, los 12 anuncios del BOCM con enlace que siguen abiertos.
- **Daily del 25/12, leído**: sin novedades y sin mensaje. No se leyeron AENA, en mantenimiento, ni el ISCIII, que da un error suyo desde el 23 por la tarde: a los tres días se abrió sola la incidencia [#76](https://github.com/tragabytes/vigia-enfermeria/issues/76), que se cierra sola cuando se vuelva a leer.

**24/12/2026, noche: núcleo v0.27.0** (spec 006, fase 4; D145-D149 del núcleo): cada aviso de Telegram lleva una cita plegada, «¿Por qué me llega?», con el motivo a la vista. Al tocarla sale el resto y, si hay una frase guardada, «Enséñamelo en el anuncio», que la abre en el panel. Los recordatorios de cierre también la llevan.
- **No llegan más mensajes**: rehechos los de verdad desde el 1 de septiembre, 24 y 24.
- **El panel también cambia**: «Hoy…» cuenta todo lo que se avisó. Seis respuestas; la del Canal de Isabel II del 22/12 hablaba de abril y su aviso, del listado de notas.
- **Por comprobar** en el primer daily con avisos: que la cita llega plegada y que «Enséñamelo» abre su ficha.

**24/12/2026, tarde: núcleo v0.26.0** (spec 006, fase 3; D141-D144 del núcleo): en cada ficha del panel, «¿Por qué me llega?» enseña las frases del anuncio que cuentan y dice por qué llega, cuándo salió y qué hacer ahora.
- **Aquí solo cambia la versión**: los motivos de este bot están en el perfil por defecto del núcleo.
- **El BOCM que no conteste**, que desde GitHub son muchos días, se nombra en «¿Se ha leído todo?» y se vuelve a pedir hasta diez días.
- **Comprobado**: `anuncios: 20 leídos de 20 que faltaban`, el 24/12; y el BOCM de ese día se leyó el 25.

**24/12/2026: núcleo v0.25.0** (spec 006, fase 2; D131-D140 del núcleo): Vigía lee las bases de los anuncios del BOE y del BOCM, y el aviso dice qué piden: «si tienes…», «solo si ya eres…», la tasa y dónde se pide. De los 8 de este año lee 6; de Getafe y Ceuta dice dónde están.
- **San Fernando de Henares**: «si tienes permiso de conducir clase B», y 31,10 € de tasa. Sus recordatorios también lo dicen.
- Salta desde la v0.24.0: la v0.24.2 solo cambiaba las subvenciones, y aquí no hay.
- **Comprobado** el 24/12: `bases: 1 leídas de 2` y, en la pasada siguiente, la otra.
- **Comprobado** el 24/12: no llegó «Cierra mañana» de la oposición de la Comunidad, y San Fernando sale hasta el 11/1/2027.

**23/12/2026, tarde: núcleo v0.24.0** (spec 006, fase 1; D123-D129 del núcleo): cada aviso, recordatorio y ficha del panel empieza diciendo si puede apuntarse: 🟢 puedes, 🟡 no lo sé seguro, ⚪️ ya no. Lo que ya estaba cerrado al verlo va en una línea al final.
- **Comprobado** el 24/12: **no** llegó «Cierra mañana» de la oposición de la Comunidad (acaba el 28/12 y es solo para aprobados) y San Fernando de Henares sale hasta el 11/1/2027.

**23/12/2026: núcleo v0.23.0** (D121 del núcleo): lo que cuenta la fuente se guarda hasta que la IA lo resume. Daily del 23/12 leído: llegaron la EGOA y Las Rozas, y la issue #58 está cerrada.
- **Comprobado** el 25/12: leídos los BOCM del 21 al 24, menos un PDF del 23 (una plaza de auxiliar administrativo en Griñón), y resumida la plaza de San Fernando de Henares.

**22/12/2026, noche: panel nuevo para el móvil y núcleo v0.22.3** (spec 005 y D109-D120 del núcleo). La portada enseña convocatorias, no avisos sueltos: qué se puede pedir, cuánto queda y qué ha cambiado desde la última visita.
- **Es el mismo código en los dos bots** y vive en el núcleo (`vigia/panel/`): un arreglo se hace allí, una vez. Lo propio de este bot (nombre, tipos y la pregunta de «¿Cuál me encaja?») está en `panel` de su perfil.
- **El panel de antes sigue entero** en [`clasico.html`](https://tragabytes.github.io/vigia-enfermeria/clasico.html) (`web/` de este repo) y al final de la Lista hay un enlace.
- **Republicarlo sin buscar ni avisar**: Actions → daily → Run workflow → «Solo republicar el panel».
- **Volver al de antes**: en `web/`, renombrar `clasico.html` a `index.html` y quitar del `daily.yml` el paso «Añadir el panel del núcleo».
- Los avisos de Telegram llevan un enlace más, «Ver en el panel», a su convocatoria. La promoción interna de la Comunidad ya no se mezcla con el turno libre.
- **La API de Claude estuvo sin saldo la tarde del 22/12** y ya funciona. El daily de esa tarde avisó sin resumen ni filtro; en el del 23/12 se resumieron 3 de los 4 (falta San Fernando de Henares; detalle en el relevo del núcleo).
- **Comprobado** en el daily del 23/12: 20 procesos vivos y 3 fichas escritas. Falta que Laureano vea que «Ver en el panel» abre la convocatoria correcta.

**22/12/2026, tarde: núcleo v0.21.0** (D99-D108 del núcleo):
- **EGOA, especialidad Sanidad y Consumo**: ya es relevante (31 plazas, cierra el 21/1/2027). Estaba guardada como descartada, así que el siguiente daily se la vuelve a preguntar a la IA.
- **La promoción interna no se descarta**; el resumen empieza por «Solo promoción interna».
- **Issue de salud**: solo si una fuente lleva 3 días seguidos fallando.
- **Panel**: fuera BOAM, Ayuntamiento de Madrid, Metro y administracion.gob, que no leían nada. Lo suyo se busca en BOE, BOCM y datos.madrid.es.
- El primer cambio de una página ya avisada dice qué ha cambiado.
- **Comprobado**: la EGOA llegó el 23/12 (31 plazas, cierra el 21/1/2027) y la issue #58 se cerró sola el 22/12.

**22/12/2026: núcleo v0.20.0, lo que pidió Laureano** (D93-D98 del núcleo):
- **Plazas de enfermería sin especialidad** (como las del gabinete médico del Congreso): llegan si son en la Comunidad de Madrid y no son de hospital, centro de salud, urgencias ni residencia.
- **Mensaje claro**: título legible, un bloque por proceso, el plazo arriba.
- Ya no se descartan las convocatorias que nombran varias especialidades, y un proceso se sigue 365 días después de cerrar el plazo.
- **Calendario del Canal de Isabel II**: el primer aviso traerá el listado definitivo de notas de la convocatoria 245, publicado desde el 11/11.
- **Comprobado** el 23/12: el formato nuevo y `canal_isabel_ii_calendario 1 raw items, 0 errores`.
- **Para otra sesión**: la clave de InfoJobs.

**22/12/2026: núcleo v0.19.0 (revisión nocturna, spec 004 del núcleo).** El BOCM abre por fin los anuncios de empleo de los ayuntamientos (en 2026, ninguno de 5.051: la plaza fija de Getafe llegó 20 días tarde), lee también los sábados y va de uno en uno con 10 s de pausa. Los plazos «N días hábiles» los cuenta el código. Un aviso no se da por enviado hasta que Telegram lo acepta, y una fuente que lleva 3 días sin leerse abre una issue asignada a Laureano. **Por comprobar en el primer daily**: `bocm … 0 errores` y que el run dura entre 2 y 8 minutos más. Detalle: D78-D91 en vigia-core.

**21/12/2026: núcleo v0.18.1.** CODEM se lee desde su web y no desde sus RSS. Desde el 16/12, el RSS de actualidad fallaba en todos los dailies: el servidor de CODEM tarda más de 90 s en generarlo y su cortafuegos corta con un 504. El listado `codem.es/actualidad` responde en 3 s y cada noticia lleva ya su enlace propio (el RSS daba a todas el mismo, y el enricher no podía leerlas). Trae también la v0.18.0, cuyo campo nuevo viene vacío: a enfermería no le cambia nada. **Comprobado el 22/12**: en el daily del 21/12 a las 17:32 (v0.18.1), `codem 5 raw items, 0 errores` y el probe en `ok` sobre `codem.es/actualidad`; en el del 22/12 (v0.19.0, que lo incluye), `codem 1 raw items, 0 errores`. De CODEM no llegó nada nuevo al dashboard (ninguna noticia pasa el extractor) y nada se repitió. Detalle: D73-D77 en vigia-core.

**21/12/2026: núcleo v0.17.2.** Si una web contesta con la comprobación anti-robots de Cloudflare, el log, el probe y la issue de salud dicen `bloqueada por el anti-robots de Cloudflare (HTTP N)`; antes decían «Too Many Requests», «Forbidden» o «posible parser roto». A enfermería no le cambia qué se lee. Detalle: D63-D67 en vigia-core.

**19/12/2026: núcleo v0.17.1.** Si Telegram tarda en contestar, cada envío se intenta 3 veces y lo que no sale se reenvía en el siguiente daily marcado «Con retraso»; antes se perdía (el 4/12 y el 16/12 aquí, el 18/12 en docencia). Si un daily sale en rojo con `Telegram no respondió: N mensajes guardados`, no se ha perdido nada. Detalle: D48-D53 en vigia-core.

**18/12/2026: núcleo v0.17.0 (spec 003 del núcleo).** Nada de contratos temporales sueltos (las bolsas e interinidades públicas siguen), Fraternidad-Muprespa fuera, de SPMAS solo «Empresa cliente», y se acaban las «actualizaciones» repetidas de ePreselec. Qué comprobar en el primer daily: el `tasks.md` de esa spec en vigia-core.

**Estado (14/10/2026).** En producción con vigia-core **v0.15.0** (mira 3 días hacia atrás). Dailies en verde del 1 al 14/10, salvo el 7/10: GitHub devolvió un error 500 al subir el dashboard (fallo suyo, pasajero).

## Resuelto el 19/10/2026
- **Bolsa de la UAH**: no se pierde nada. Los desplegables solo pliegan en pantalla; las 69 ofertas vienen enteras en el HTML y la fuente las lee todas (hoy saca la bolsa de Enfermería del Trabajo, de 2020). Un test del núcleo fija esa estructura.

## Resuelto el 16/10/2026 (núcleo v0.10.0, DECISIONES D24-D26)
- **URJC y UPM**: no necesitan fuente propia. Sus oposiciones salen en el BOE, y el BOE y el BOCM ya abren las convocatorias de personal no docente de universidades. Las bolsas temporales de la UPM solo están en su web; hoy no compensa (no hay ninguna de enfermería).
- **ePreselec**: con una página basta (pocas ofertas al día). Se añaden SPMAS y Applus, **solo ofertas de Madrid**. Preving ya no usa ePreselec.
- **«Vigilancia de la salud» + enfermería** cuenta como señal válida.

## Siguiente en cola (apuntado el 16/10/2026)

Por orden. Lo de la lista larga de abajo sigue vivo, pero esto va primero.

**Sin decisión previa (se puede hacer directamente):**
1. **INIA, FNMT, EMT, Paradores y ayuntamientos medianos**: investigar cuáles tienen portal propio legible; hoy solo hay cobertura indirecta por BOE/BOCM. *Medio.*
2. **Medir la tasa de plazos de inscripción** que saca el enricher (29 % en junio). Si sigue baja, los recordatorios de «cierra en 3 días» fallan. *Medio.*

**Necesitan una decisión de Laureano antes:**
3. ~~**Dashboard en el móvil**~~ Hecho el 22/12/2026 (spec 005 del núcleo).
4. **`/seguir` un proceso concreto**: el diseño está en `historico/BACKLOG.md`.
5. **Desactivar `isciii` y `las_rozas`**, que solo meten ruido en los logs.

## Pendientes vivos

Sacados de `historico/BACKLOG.md`, `historico/PLAN_MAESTRO.md`, `historico/PLAN.md` e `historico/incidents/`, y comprobados contra el código el 14/10/2026. Lo que el backlog daba por pendiente pero ya está hecho u obsoleto no aparece.

### Fuentes que faltan
- **INIA (SharePoint), IEO (no responde), FNMT, EMT, Paradores, Majadahonda y otros ayuntamientos**: hoy solo hay cobertura indirecta por BOE/BOCM. *Medio cada uno.*
- **Mutuas y servicios de prevención en InfoJobs, TalentClue y portales que dan 403**: bloqueado; haría falta un navegador automatizado. *Grande.*
- **Metro de Madrid por InfoEmpleo o LinkedIn**: solo si se demuestra que se pierde algo. *Medio.*

### Mejoras
- **Medir y subir la tasa de plazos de inscripción extraídos** (~29 % en junio; hay una mejora en v0.4.3 sin medir). *Medio.*
- ~~**Dashboard en el móvil**~~ (hecho el 22/12/2026, spec 005 del núcleo): rediseñar «Base de datos histórica» (tarjetas, filtros plegables). El backlog pide hacer antes una maqueta con Laureano. *Medio.*
- **Decidir si se desactivan `isciii` y `las_rozas`** para quitar ruido de los logs. *Pequeño, decisión de Laureano.*

### Ideas grandes (sin decidir)
- **Suscripción de terceros** (formulario en la web). *Grande.*
- **Seguir un proceso concreto** (`/seguir`, botón en cada aviso, avisos cuando cambie). El diseño está hecho en el backlog. *Grande.*
- **Servidor en España** para las webs que bloquean a GitHub. *Grande.*
- **Enricher nivel 3**: enlazar correcciones y anexos con su convocatoria. *Grande.*
- **Auditoría mensual con IA de organismos que faltan** (el agente semanal solo vigila las fuentes que ya existen). *Medio.*
- **CSV histórico de todos los hallazgos.** *Pequeño.*
