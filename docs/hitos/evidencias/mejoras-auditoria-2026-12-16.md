# Mejoras de la plataforma · 16 de diciembre de 2026

Implementación a partir de la [auditoría](../../auditoria-plataforma-2026-12-16.md) sobre `d7c199a`. Tras validar en Docker, el 16 de diciembre se aplicó únicamente la [migración 20261216231759](../../../supabase/migrations/20261216231759_audit_workspace.sql) al proyecto Cloud `gzwrqvqofcrdjvzoblaz` antes de publicar la interfaz. Supabase CLI 2.119.0 confirmó 100 versiones coincidentes y cero errores de lint en public y private. La migración reemplaza cinco funciones privadas. No se aplicaron seeds, roles ni cambios en Vault.

## Fases y resultados

| Fase | Qué cambió | Cómo se verificó |
|---|---|---|
| 1. Operación y alta | Inicio muestra incidencias a administradores. Operación incluye objetivos de respaldo y pasos previos a la activación. Inicio y ficha distinguen reglas sin responsable, activas, futuras y pausadas, con enlaces de corrección. La preparación es actual, aunque se consulte un mes histórico. | Pruebas del acceso a los enlaces, indicadores H11 y recuperación H08 en dos proyectos aislados. |
| 2. Listados y acciones | Documentos ordena por título de obligación, plazo o inicio de periodo antes de paginar, con desempate por identificador. Se corrigen enlaces fuera de rango, cambios de empresa, filtros inválidos y nombres históricos ausentes. Empresas permite reintentar la carga del editor. Actualizar avisos consulta la bandeja seleccionada. | SQL H11, cambio de contexto con cero filas, URL antigua, petición de alertas y fallo simulado del directorio seguido de recuperación. |
| 3. Interfaz | Cabecera compacta, títulos por ruta, indicadores con valor accesible y empresa única desplegada en móvil. Actividades facilita ver todos los grupos. Avisos muestra empresa cuando está disponible. Tributario y Laboral resumen pendientes y observados por mes. Reportes muestra filtros, unidad y total antes de exportar. SUNAT distingue intento, consulta completa y cobertura parcial. | [22 recorridos](capturas/mejoras-20261216/checks.json) en Chrome con cuatro perfiles. Se comprobó el ancho en 47 combinaciones de perfil y vista a 320, 375, 768, 1024 y 1366 px. Incluye teclado, cierre con Escape y devolución del foco. |
| 4. Administración | Auditoría compara los campos y conserva el detalle técnico. Historial pagina de 25 en 25 y busca por motivo. El catálogo excluye tipos incompatibles antes de contar. Plantillas identifica regímenes publicados. | H09 confirmó que 30 tipos con cuatro exclusiones producen páginas de 25 y 1. Se comprobó la consulta de perfiles por membresía y se restauró la empresa 101 por RPC en una transacción con reversión. |
| 5. Rendimiento | Búsqueda tras 280 ms o Enter, directorio bajo demanda en Empresas y Usuarios, lecturas por lotes con orden estable y perfiles en grupos de 80. Las invalidaciones distinguen usuario, estudio y dependencias en cargas y avisos. | Pruebas de separación de caché, registro 1.001 y exportador con 30.000 filas simuladas en 60 lotes. Las operaciones que pueden modificar permisos mantienen invalidación amplia dentro del estudio. |

[Inicio móvil](capturas/mejoras-20261216/0-320.png) · [Inicio de escritorio](capturas/mejoras-20261216/0-1366.png) · [Reportes móvil](capturas/mejoras-20261216/11-320.png)

## Validación técnica

- 518 pruebas en 78 archivos. Pasaron TypeScript, ESLint, arquitectura, compilación optimizada con Yarn y comprobación de secretos configurados en el paquete del navegador.
- En el laboratorio de restauración se ejecutaron 293 comprobaciones pgTAP en 14 archivos, incluida la exigencia de RLS en todas las tablas públicas. Los dos scripts específicos de H10 requieren la conexión ficticia del laboratorio H09. Se ejecutaron allí con `yarn tsx scripts/verify-h10-dispatch-sql.ts --audit` y pasaron 34 comprobaciones de despacho y 6 de recuperación parcial. Ambos revirtieron los datos.
- [Ensayo de recuperación](capturas/mejoras-20261216/recovery.json) con `yarn test:h08:recovery`. Una empresa histórica anterior a H09, un PDF de 883 bytes, 100 migraciones y 13 huellas históricas. Respaldo en 1,89 s y recuperación en 84,75 s incluyendo preparación y regresiones. Se verificaron la copia incremental, los permisos de descarga, el vencimiento del enlace, la revocación de sesiones, el acceso nuevo y la ausencia de tareas activas en el destino. El tamaño del ensayo impide extrapolar los tiempos a producción.

## Capacidad local

`yarn tsx scripts/verify-h11-capacity.mts` reutiliza el volumen H07 en Docker H11 y revierte la transacción. Incluye 30 empresas, 1.000 trabajadores, 12.000 obligaciones, 1.000 versiones de metadatos de enero y 1.000 pendientes de febrero. Se actualizaron las estadísticas del planificador antes de medir. Cada P95 usa el puesto 19 de 20 consultas tras una de calentamiento.

| Consulta SQL | Filas en primera página | P95 |
|---|---:|---:|
| Indicadores por empresa | 25 | 1.249 ms |
| Archivos subidos | 25 | 911 ms |
| Entregas pendientes | 25 | 1.414 ms |
| Asistentes | 1 | 1.343 ms |

Los cuatro resultados cumplen el objetivo inicial de 2 s en esta muestra secuencial. La primera corrida sin actualizar estadísticas se interrumpió por lentitud. Conviene controlar el mantenimiento de estadísticas después de importaciones grandes. El selector requiere otra medición con muchos asistentes por empresa.

### Tiempos de navegador

Se midió desde la navegación hasta el primer indicador o artículo visible en Chrome local con datos de octubre de 2026. Cada serie contiene 20 muestras por vista además del calentamiento. La [primera serie](capturas/mejoras-20261216/latency.json) coincidió con otras pruebas. La [segunda serie](capturas/mejoras-20261216/latency-repeat.json) se ejecutó sin otros controles en paralelo.

| Vista | P95 auditoría inicial | P95 primera serie | P50 segunda serie | P95 segunda serie |
|---|---:|---:|---:|---:|
| Inicio | 376 ms | 569 ms | 350 ms | 508 ms |
| Archivos subidos | 370 ms | 515 ms | 347 ms | 497 ms |
| Pendientes | 328 ms | 475 ms | 366 ms | 1.053 ms |

El P95 del navegador aumentó en las tres vistas frente a la referencia. En Pendientes, 18 cargas tardaron hasta 487 ms y dos tardaron 1.053 y 1.102 ms. Estas muestras no permiten atribuir la diferencia a una causa. Para aislarla conviene comparar ambas versiones con el mismo ejecutor y separar tiempos de respuesta, hidratación y consultas. No sumar estos tiempos a los de capacidad SQL, que usan otro volumen.

Una [tercera serie instrumentada](capturas/mejoras-20261216/latency-frames.json) registró el primer fotograma en que el resultado ocupó espacio visible y conservó el tiempo de espera del ejecutor. El P95 de ese fotograma fue 370 ms en Inicio, 377 ms en Archivos y 374 ms en Pendientes. El ejecutor terminó de detectar los resultados a los 414, 491 y 468 ms respectivamente. En Pendientes el P95 de recepción del HTML fue 30 ms y el de inicio de la primera consulta de reportes fue 296 ms desde la navegación. La mayor parte de la espera ocurrió antes de iniciar esa consulta. No se reprodujo el pico de un segundo en esta serie. La causa del pico anterior sigue abierta.

## Operación en Cloud

El commit `a2c012e` se publicó en Vercel y se comprobó en el dominio canónico con las 11 rutas y sus títulos. [Validación de GitHub](https://github.com/taxskilproject-tech/taxskill/actions/runs/49966393123).

El 16/12 a las 22:25 de Lima se confirmó una nueva copia cifrada en el bucket privado del proyecto. Se descargó y verificó el manifiesto, la base y el objeto incluido. La restauración en un proyecto Docker vacío validó las 100 migraciones, relaciones, integridad de los bytes y ausencia de sesiones y tareas activas. Se eliminó exclusivamente el laboratorio efímero creado para esa comprobación. La copia permanece dentro del proyecto y comparte su riesgo de indisponibilidad.

Después de registrar la restauración, se activó `h08-generation` para todas las empresas elegibles. Se observaron varias ejecuciones correctas de Cron sin fallos de generación. Las reglas en preparación requieren una cuenta con permiso de entrega y una asignación explícita. No se cambiaron permisos ni responsables. Se mantiene la pausa de avisos y WhatsApp.

El panel separa la salud de los procesos del número de entregables pendientes de preparación en empresas activas. El cálculo temporal usa el reloj del servidor que registra las ejecuciones. Se detectó un desfase entre el equipo local y la base que producía falsas alertas.

La revisión operativa pasó 520 pruebas en 78 archivos y [23 recorridos locales](capturas/mejoras-20261216/checks-operacion.json), incluidos los modos con y sin WhatsApp. Tras la inspección a 320 px se acortaron las etiquetas del selector.

## Pendientes de aceptación y operación

- Por decisión del usuario, la copia diaria y el monitoreo automático siguen sin programarse. La copia manual deja de cumplir el objetivo después de 24 horas. Quedan pendientes retención efectiva y recuperación con volumen representativo.
- El administrador indicará las cuentas por empresa y módulo antes de asignar accesos. Mantener WhatsApp pausado hasta autorización expresa y verificación de destinatarios.
- Falta comprobar dispositivos físicos, zoom real al 200 %, lector de pantalla, tiempos con usuarios y retorno visual desde un expediente con reingreso. La suite SQL incluye H05.
- El directorio de edición aún reúne los lotes autorizados en memoria. Falta medir concurrencia, tiempos por guardado y memoria de Excel y PDF en dispositivos móviles. La prueba de 30.000 filas comprueba la recolección de lotes en memoria, sin generar archivos de ese tamaño.
