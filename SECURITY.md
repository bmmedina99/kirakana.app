# Política de seguridad de KiraKana

## Cómo comunicar una vulnerabilidad

Envía un [informe privado en GitHub](https://github.com/bmmedina99/kirakana.app/security/advisories/new).
Evita publicar los detalles en una issue, un comentario o un pull request.
Coordina la divulgación con el mantenedor a través del informe privado.

Incluye en el informe los datos que tengas disponibles.

- La página o el componente afectado y la versión, rama o commit que probaste.
- El impacto que podría tener el fallo y a quién afectaría.
- Los pasos mínimos para reproducirlo con datos ficticios.
- El navegador y el sistema operativo si el fallo ocurre en la aplicación.

Si adjuntas capturas o registros, elimina los datos personales, las credenciales
y el historial de práctica. Limita las pruebas a tu propio entorno y evita
interrumpir el servicio o acceder a información de otras personas.

## Alcance

La prioridad es la versión publicada en [kirakana.app](https://kirakana.app/)
desde la rama `production`. También puedes comunicar problemas en `develop`,
en las dependencias del proyecto o en el proceso de compilación y publicación.

KiraKana guarda el progreso en el navegador, en `localStorage`. Poder editar
tu propio progreso desde las herramientas de desarrollo es normal. Si un
tercero pudiera leerlo o modificarlo sin tu permiso, comunícalo en privado.

Para errores sin impacto en la seguridad, como una lectura incorrecta de un
kana, usa el [formulario de errores](https://github.com/bmmedina99/kirakana.app/issues/new?template=bug_report.yml).
