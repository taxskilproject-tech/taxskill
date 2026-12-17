# Auditoría de TaxSkills · 16 de diciembre de 2026

**Recomendación para decidir el próximo ciclo.** Antes de ampliar el uso real, verificar recuperación y automatizaciones. En paralelo, hacer visible qué impide empezar a trabajar con cada empresa y corregir las acciones que hoy muestran resultados engañosos. Conservar la navegación por módulos y la separación entre obligaciones, archivos y versiones.

## Qué vio el administrador en Cloud

El 16 de diciembre a las 18:11 de Lima, [Operación](https://taxskill.vercel.app/configuracion?tab=operacion) mostró «La operación requiere atención» en el modo de producción. [Inicio](https://taxskill.vercel.app/dashboard) mostraba cuatro empresas sin obligaciones para diciembre. En Actividades, el grupo Todas indicaba cero. Una empresa de prueba tenía **cuatro entregables pendientes de responsable y cero activos**. El catálogo mostraba 30 tipos y el selector de plantillas mostraba dos regímenes publicados y seis en borrador.

Estos datos explican por qué un tablero de ceros es insuficiente. La preparación de una empresa, la emisión de obligaciones y el seguimiento de entregas son etapas distintas. Las cuatro pendientes de asignación corresponden a una empresa inspeccionada. Se desconoce la causa de los ceros en las demás.

| Prioridad | Evidencia y riesgo | Acción recomendada y prueba de cierre |
|---|---|---|
| P0 · Recuperación | El último respaldo confirmado por la aplicación es del **18 de octubre a las 15:37 de Lima**, hace 59 días. H08 propone un punto de recuperación de 24 h. Pueden existir otras copias fuera de este registro. | Operaciones debe conciliar el registro con el ejecutor y el almacenamiento. Verificar una copia reciente de base y objetos, restaurarla en un entorno aislado y comprobar integridad, acceso y tiempo. Objetivos iniciales de H08 de 8 h de recuperación y 30 días de retención. |
| P0 · Automatización | El panel marca **Generación documental** y **Avisos y resumen diario** como procesos sin configurar. La limpieza de cargas figura activa y correcta. Es coherente con la pausa documentada de H08. | Antes del piloto, comprobar la razón de la pausa, empresas afectadas, responsables y destinatarios. Simular en Docker y revisar el volumen atrasado. En una puesta en marcha autorizada exigir evidencia de ejecución, ausencia de duplicados, recepción y alerta ante fallo. El proceso diario de SUNAT tiene su propio circuito. |
| P1 · Alta y seguimiento | La ficha muestra una orientación genérica para activar y generar. El motivo específico aparece en Configuración. Un administrador puede intentar generar sin resolver la asignación. | Mostrar el estado de preparación en Inicio y ficha con enlaces directos. Medir cuántas empresas quedan listas y cuánto tarda el primer ciclo. El administrador debe llegar desde Inicio hasta la acción pendiente en dos interacciones como máximo. |

P0 indica una condición para operar de forma desatendida. No se constató pérdida de datos ni incumplimiento de un plazo real. La revisión no habilitó trabajos, envíos ni copias. Referencias en [H08](hitos/h08-preparacion-produccion.md), [operación](operacion-produccion.md), [cierre de hitos](hitos/evidencias/cierre-hitos.md) y [H09](entregables-plantillas-empresa.md).

### Ejemplo propuesto para Inicio y ficha

> **Preparación incompleta · 4 entregables sin responsable**
>
> Asigna una cuenta con permiso de entrega para que estos documentos puedan generarse.
>
> **Asignar responsables** · Ver entregables

Mostrarlo solo a quien corresponda. Si falta una cuenta elegible, dirigir al administrador a Usuarios. Para un cliente, mostrar qué puede hacer y a quién consultar. Diferenciar además «Inicio futuro», «Pausado», «Generación pendiente» y «Sin exigibles en este mes» con la información disponible. Conservar la fórmula de cumplimiento de [H11](hitos/h11-indicadores-asistentes.md). En la vista interna del estudio, donde [el componente omite los indicadores](../src/features/reporting/components/company-followup.tsx), explicar el alcance y ofrecer Actividades internas. Este último caso se identificó por código.

## Fallos reproducidos en Docker

Los casos siguientes se observaron con el perfil administrador en la compilación local de `d7c199a`. Las capturas contienen únicamente datos ficticios del laboratorio H11.

### P1 · Documentos ignora el orden seleccionado

Con octubre de 2026 y las opciones Plazo, Título y Periodo reciente obtuve **una sola secuencia** en cada pestaña. Comparé seis versiones subidas y las primeras 25 filas de 34 pendientes. Al elegir periodo reciente aparecieron archivos anuales de enero antes de los de octubre.

El [selector](../src/features/reporting/components/document-filters.tsx) envía `sort`, pero [H11, líneas 123 y 143](../supabase/migrations/20261107183652_h11_delivery_indicators.sql) fija los pendientes por plazo y las versiones por fecha de finalización. [Ver filtros](hitos/evidencias/capturas/auditoria-20261216/admin-pending-sort.png).

**Corrección y aceptación.** Definir qué significa título para cada pestaña, ordenar en la consulta antes de paginar y desempatar por identificador. Ofrecer únicamente órdenes aplicables. Probar dos páginas con títulos, plazos y periodos en orden diferente, incluyendo un anual. Comprobar orden global y ausencia de duplicados.

### P1 · Al cambiar de empresa se puede perder el listado

Desde la página 2 de Pendientes elegí otra empresa con cero resultados. Apareció [«Página 2 de 1»](hitos/evidencias/capturas/auditoria-20261216/admin-company-change.png). Con `/documentos?document_month=2026-10&page=2`, [la vista mostró seis registros, cero filas y ningún botón para volver](hitos/evidencias/capturas/auditoria-20261216/admin-docpage.png). En Inicio, el mismo mes y página dejaron vacía la sección de indicadores. Con un mes inválido se pide limpiar los filtros sin ofrecer ese control.

**Corrección y aceptación.** Al cambiar de contexto global, reiniciar la página y conservar filtros compatibles. Si un enlace antiguo excede el total, corregir la URL y volver a consultar una vez. Evitar duplicar los contadores cuando solo hay una página. Dar una acción de recuperación a los filtros inválidos de Inicio. Ver [contexto](../src/features/auth/hooks/use-company-context.ts), [paginación](../src/features/access/components/pagination.tsx) e [Inicio](../src/features/dashboard/pages/dashboard-page.tsx).

### P1 · Actualizar avisos consulta otra bandeja

En Notificaciones → Buzón SUNAT, «Actualizar avisos» produjo una consulta `notifications` y ninguna `alerts`. El [botón principal](../src/features/notifications/pages/notifications-page.tsx) sigue conectado a avisos documentales. [La bandeja SUNAT](../src/features/sunat-mailbox/components/alerts.tsx) tiene su propia consulta.

**Corrección y aceptación.** El botón debe recargar los avisos guardados del origen visible, mantener empresa, filtro y página, y mostrar progreso y error de esa consulta. Nunca debe iniciar una conexión SOL. Mostrar subtotales por origen junto al total de la campana para explicar de dónde vienen los pendientes.

### P1 · Reintentar en Empresas puede dejar al usuario bloqueado

Simulé un fallo local solo en la lectura de roles. Tras retirar el fallo y pulsar «Reintentar consulta», las peticiones de empresas pasaron de una a dos y las de roles permanecieron en dos. [El error siguió visible](hitos/evidencias/capturas/auditoria-20261216/admin-retry.png). [Empresas](../src/features/companies/pages/companies-page.tsx) combina los errores de listado y directorio pero reintenta únicamente el listado.

**Corrección y aceptación.** Separar la disponibilidad del listado de la del formulario. Cargar el directorio cuando se necesite, identificar el recurso fallido y reintentar ese recurso. Probar fallo de roles, fallo del listado y ambos simultáneos. Tras recuperar el servicio se debe poder abrir el formulario sin recargar la página.

### P2 · El nombre ausente cambia el significado del destino

En el laboratorio, [un pendiente de la empresa A](hitos/evidencias/capturas/auditoria-20261216/admin-pendientes-375.png) apareció como [«Interna del estudio» en el detalle](hitos/evidencias/capturas/auditoria-20261216/admin-detail-loaded.png). El [generador de prueba](../supabase/tests/helpers/document-workspace.psql) omite el nombre histórico que usa [la pantalla](../src/features/documents/pages/obligation-detail-page.tsx). La generación ordinaria sí guarda ese nombre. El caso acredita una inconsistencia del laboratorio y una debilidad al presentar datos incompletos. No demuestra una asignación errónea en Cloud.

Reservar «Interna del estudio» para una obligación sin empresa. Si hay identificador y falta el nombre histórico, indicar «Empresa sin nombre registrado» o mostrar el nombre autorizado identificado como actual. Completar los datos de prueba y conservar un caso incompleto como regresión.

## Interfaces y accesibilidad

Revisé 23 vistas o estados con administrador y ocho con cada uno de los otros tres perfiles. En las **47 combinaciones** comprobé 320, 375, 768, 1024 y 1366 px de ancho en Chromium. Las 47 desbordaron a 320 px. En los otros cuatro anchos no detecté desplazamiento horizontal de la página en esos estados. La prueba mide el ancho del documento y no descarta recortes dentro de controles.

| Prioridad y superficie | Observación | Mejora y forma de comprobarla |
|---|---|---|
| P1 · Cabecera común | A 320 px el bloque de cuenta y avisos llega a 333 px en tres perfiles y a 330 px en supervisor. [Captura](hitos/evidencias/capturas/auditoria-20261216/admin-inicio-320.png) · [Cabecera](../src/features/auth/components/workspace-topbar.tsx) | Reservar espacio para la campana y el menú. Contraer el nombre en anchos estrechos y conservar el nombre accesible. Probar nombres largos y tres cifras sin tapar foco ni acciones. |
| P1 · Inicio accesible | Los botones de [indicadores](../src/features/reporting/components/company-indicator-row.tsx) definen un nombre accesible con indicador y empresa que omite el valor visible. Las 47 vistas compartieron [el mismo título de pestaña](../src/app/layout.tsx). | Incluir valor y unidad en el nombre o descripción accesible. Asignar títulos por sección sin identificadores privados. Verificar con teclado, lector de pantalla y zoom real al 200 %. |
| P2 · Inicio móvil | [El Cliente con una empresa](hitos/evidencias/capturas/auditoria-20261216/client-inicio-375.png) debe desplegarla para conocer cualquier cifra. [En escritorio](hitos/evidencias/capturas/auditoria-20261216/admin-inicio-1366.png) los cuatro valores se ven juntos. | Abrir el único resultado por defecto. Con varias empresas mostrar pendientes y fuera de plazo en la fila cerrada. Mantener los cuatro indicadores y el mes. |
| P2 · Actividades y avisos | Cuando Mis entregas está vacío se sugiere consultar Todas. En móvil esa opción está dentro de un selector. [Avisos similares](hitos/evidencias/capturas/auditoria-20261216/admin-avisos-375.png) son difíciles de distinguir. | Añadir «Ver todas» si hay resultados en otros grupos. Identificar empresa, periodo y archivo en los avisos cuando se disponga de ellos. Dar nombres específicos a los botones de marcar leído. |
| P2 · Tributario y Laboral | El selector de periodo agrupa los documentos. El recuento por mes por sí solo no dice dónde actuar. El laboratorio H11 no tenía trabajadores para recorrer reingresos. | Mostrar un resumen de pendientes y observados por mes. En el expediente mantener visibles trabajador, vínculo laboral y etapa, y comprobar retorno desde un archivo en un caso con reingreso. Respetar [el modelo de periodos](vista-documental-periodos.md) y [el expediente](expediente-laboral.md). |
| P2 · Documentos y Reportes | Conviven mes documental, clave, año y mes de inicio. El resumen cerrado suele indicar cantidad de filtros. A 375 px [el tipo de reporte queda truncado](hitos/evidencias/capturas/auditoria-20261216/admin-reportes-375.png). | Mostrar valores aplicados y permitir quitar cada uno. Explicar solapamiento frente a inicio del periodo. Dar una fila completa al tipo de reporte en móvil y mostrar unidad, total y filtros antes de exportar. |
| P2 · Auditoría e historial | El [detalle de auditoría](../src/features/reporting/components/audit-event-row.tsx) muestra JSON. La [restauración](../src/features/configuration/repositories/history.repository.ts) limita la vista a los últimos 100 eliminados por tipo y lo advierte. | Presentar primero campos modificados, valor anterior y nuevo. Conservar el detalle técnico desplegable. Paginar el historial con búsqueda y probar recuperación del registro 101 sin alterar las reglas de conservación. |
| P2 · SUNAT | La [cobertura parcial por paginación](../src/features/sunat-mailbox/components/inbox-results.tsx) se presenta en texto pequeño y neutro. La [limitación del origen](hitos/evidencias/h10-cierre.md) está documentada. | Dar prioridad visual a «Consulta incompleta» junto al total. Separar último intento y última consulta completa. Evitar que una búsqueda sin coincidencias sugiera ausencia certificada. |
| P2 · Catálogo y plantillas | El [selector de tipos](../src/features/documents/components/rule-catalog-picker.tsx) descarta incompatibles con el perfil después de paginar y conserva el total previo. Riesgo por código, sin reproducción con el catálogo pequeño de H11. | Calcular elegibilidad antes del conteo y paginación. Probar más de 25 tipos del mismo módulo con exclusiones por cobertura. Hacer visibles los regímenes listos antes de iniciar el alta. |

## Rendimiento y mantenibilidad

Medición nueva en Docker H11 con Chrome local, compilación optimizada, usuario administrador y octubre de 2026. Una navegación de calentamiento descartada por vista, luego 20 navegaciones completas secuenciales por vista. Medí desde el inicio de cada navegación hasta el primer control o resultado visible. Los percentiles usan los puestos 10 y 19 de las 20 muestras ordenadas.

| Vista | Datos de la muestra | P50 | P95 | Máximo |
|---|---|---:|---:|---:|
| Inicio | 2 empresas | 311 ms | 376 ms | 433 ms |
| Archivos subidos | 6 versiones | 312 ms | 370 ms | 398 ms |
| Pendientes | 34 archivos, primera página | 305 ms | 328 ms | 333 ms |

Estas cifras sirven de referencia local. Los tiempos de Cloud, capacidad concurrente, archivos grandes y métricas de experiencia de usuarios reales quedan sin medir. La [medición anterior de capacidad](hitos/evidencias/capturas/auditoria-ux/latencia-local.json) usó otros recursos y condiciones. Comparar ambos registros como si fueran la misma prueba daría una conclusión incorrecta.

| Orden | Oportunidad sustentada en el código | Medida de éxito propuesta |
|---|---|---|
| 1 | [Comandos](../src/features/access/hooks/use-scoped-command.ts) y [cargas](../src/features/documents/hooks/use-upload.ts) esperan una invalidación global de caché. Limitar por identidad, empresa, recurso y dependencias afectadas, incluyendo totales globales. | Registrar solicitudes y tiempo de cada guardado antes y después. Ningún listado ajeno recargado y detalle, indicadores y avisos coherentes. Mantener el bloqueo y progreso del botón durante el trabajo real. |
| 2 | El [directorio](../src/features/access/repositories/access.repository.ts) descarga colecciones completas hasta topes de 1.000 miembros, roles y relaciones por consulta y 100 permisos. Luego solicita perfiles por lista de identificadores. | Seleccionar campos necesarios, paginar y buscar en origen. Comprobar el elemento posterior a cada límite con usuarios homónimos y permisos distintos. Mantener el acceso directo autorizado a Supabase. |
| 3 | [Actividades](../src/features/activities/hooks/use-activity-filters.ts) y [directorios](../src/features/access/hooks/use-directory-filters.ts) actualizan la URL mientras se escribe. | Separar texto en edición de búsqueda confirmada. Evaluar espera de 250–300 ms, Enter inmediato y cancelación de consultas anteriores. Medir solicitudes por término y conservar Atrás y retorno. |
| 4 | [H11](../supabase/migrations/20261107183652_h11_delivery_indicators.sql) calcula ciclos y versiones antes de agrupar. El selector de asistentes también consulta hechos históricos. | Repetir la prueba de capacidad con el volumen acordado en Docker. Medir por recurso, revisar planes y filas procesadas antes de añadir índices. Mantener P95 de consultas habituales dentro del objetivo inicial de 2 s de H08. |
| 5 | El [exportador](../src/features/reporting/services/export-pages.ts) admite 30.000 filas en lotes de 500. Puede necesitar hasta 60 consultas secuenciales y acumula las filas en memoria. | Medir tiempo y memoria en móvil y escritorio con datos locales. Conservar cancelación, huella, control de duplicados y auditoría. Evaluar cambios solo si la medición justifica el coste. |

## Plan de trabajo recomendado

1. **Operaciones y producto, antes de ampliar el piloto.** Conciliar respaldos, documentar pausas, validar responsables, comprobar canales y asignar propietario a cada alerta. Separar las empresas de prueba de las destinadas al piloto antes de habilitar envíos. Conservar todos los datos existentes.
2. **Primer ciclo de producto.** Corregir orden, paginación, actualización y reintento. Añadir estado de preparación y acceso a la acción pendiente. Resolver cabecera, títulos y lectura de cifras. Añadir regresiones a la validación automatizada.
3. **Segundo ciclo.** Simplificar filtros y avisos, optimizar directorios y caché, medir carga representativa y completar las pruebas asistidas. Validar con administrador, contador, supervisor y cliente cuánto tardan en localizar y completar una tarea.
4. **Mantenimiento.** Añadir al [índice](hitos/README.md) una tabla breve de estado vigente con fecha, versión, responsable, evidencia y pendiente. Conservar la cronología. Por ejemplo, la incidencia histórica CAP-01 figura corregida en el seguimiento del 20 de octubre y el estado actual de las plantillas ya difiere de la publicación inicial de H09.

## Alcance y límites de la evidencia

- **Fuentes.** Reglas de [agentes](../.agents/rules.md), documentación funcional y técnica de H01–H11, [auditoría UX previa](auditoria-ux-ui.md), evidencias históricas, componentes, consultas, migraciones y flujos de operación. La [publicación documentada de H11](hitos/evidencias/h11-release-smoke.json) identifica `0579253`. El repositorio revisado incorpora cambios posteriores. No se determinó el commit activo de Vercel.
- **Cloud.** Observación de solo lectura con la sesión existente en Inicio, Actividades, Empresas, ficha, Documentos, Reportes, entrada al Buzón y Configuración. Se restauró Inicio con todas las empresas. No se guardaron capturas de Cloud, consultaron mensajes reales ni ejecutaron pruebas, escrituras de negocio o cambios de configuración remotos.
- **Docker.** Inicio de sesión y ocho vistas por perfil, con Inicio, Actividades, dos vistas de Documentos, Empresas, ficha, Tributario y Notificaciones. Para administrador también Laboral general, Laboral por trabajador, entrada al Buzón, Reportes, Auditoría, Usuarios y nueve secciones de Configuración. Pruebas adicionales de detalle, orden, cambio de empresa, errores y reintento. Las [11 capturas seleccionadas](hitos/evidencias/capturas/auditoria-20261216/) corresponden al laboratorio. El ejecutor limitó las solicitudes de página a los dos orígenes locales.
- **Controles ejecutados.** Pasaron 512 pruebas en 77 archivos, ESLint, arquitectura, compilación Yarn con comprobación de TypeScript y verificación del paquete del navegador con los valores del laboratorio. La validación del paquete comprueba los secretos configurados que contempla el script. No equivale a una auditoría exhaustiva de seguridad.
- **Pendiente de validación.** No se repitieron todas las suites SQL, la matriz completa de permisos y almacenamiento, un ciclo de subida y aprobación real, una restauración, integraciones externas, lectores de pantalla ni dispositivos físicos. Las conclusiones de rendimiento se limitan al entorno descrito.
