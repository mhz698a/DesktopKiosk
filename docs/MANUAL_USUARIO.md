# Manual de usuario — DesktopKiosk

## 1. Acceder al kiosco

DesktopKiosk muestra la pantalla de acceso y mantiene la computadora bloqueada hasta que DesktopKioskCenter confirma un inicio de sesión válido.

1. En **Inicio de sesión**, escribe el identificador con el que estás registrado.
2. En **Contraseña**, escribe un punto seguido del mismo identificador.
3. Pulsa **Iniciar sesión** y espera la respuesta del centro.

El identificador puede ser el correo electrónico, el expediente de alumno o el número de empleado de personal. Los nombres y apellidos no se utilizan para iniciar sesión.

| Identificador | Contraseña requerida |
| --- | --- |
| `123456` (expediente o número de empleado) | `.123456` |
| `alguien@ejemplo.edu` | `.alguien@ejemplo.edu` |

La contraseña de esta instalación no se elige de forma independiente: debe ser exactamente un punto seguido del identificador. No agregues espacios antes ni después.

## 2. Registro de una cuenta

En la versión documentada en esta rama, DesktopKiosk muestra la pantalla **Inicio de sesión**. Aunque el proyecto contiene formularios para alumnos, docentes/administrativos y usuarios externos, la barra de navegación de esos formularios está oculta en la interfaz actual. Por tanto, no es posible seleccionar esos formularios desde la pantalla inicial del kiosco.

Para crear o corregir una cuenta, proporciona tus datos al operador de **DesktopKioskCenter**. El operador puede registrar alumnos internos, docentes, administrativos y usuarios externos desde las pestañas correspondientes. Una vez guardada la cuenta, vuelve al kiosco e inicia sesión con el identificador asignado.

El operador puede necesitar estos datos:

- **Alumno interno:** nombres, apellidos, correo electrónico, facultad y expediente.
- **Docente o administrativo:** tipo de personal, nombres, apellidos, correo electrónico, facultad y número de empleado.
- **Usuario externo:** nombres, apellidos, correo electrónico y tipo de usuario; universidad de procedencia cuando el tipo seleccionado la requiera.

El correo debe ser válido y único. El expediente y el número de empleado deben contener únicamente números. Si se informa que un correo o identificador ya existe, solicita al operador que revise el registro; no intentes crear una segunda cuenta.

## 3. Mientras utilizas el equipo

- El kiosco funciona en pantalla completa y restringe los accesos directos y menús que podrían cerrar la aplicación.
- Después de **3 minutos sin actividad** aparece un aviso de inactividad.
- Después de **5 minutos sin actividad**, el kiosco vuelve al estado bloqueado.
- Para continuar después del bloqueo, realiza de nuevo el proceso de acceso autorizado.

## 4. Avisos y problemas habituales

| Aviso o situación | Qué hacer |
| --- | --- |
| Contraseña incorrecta | Comprueba que comience con un punto y que después tenga exactamente el mismo correo, expediente o número de empleado que escribiste como identificador. |
| Usuario no registrado | Solicita al operador que revise o cree tu cuenta en DesktopKioskCenter. |
| No se encuentra el servidor central o no hay conexión | Avisa al operador. El kiosco necesita comunicarse con al menos uno de los centros para validar el acceso. |
| El resultado de un acceso no queda confirmado | No repitas continuamente el intento. El operador puede revisar **Logs de peticiones** en DesktopKioskCenter para comprobar si la solicitud llegó al centro. |

Cuando aparece un error de comunicación, espera a que termine el aviso y contacta al operador. No cierres ni reinicies el kiosco por tu cuenta.

## 5. Conexión con dos centros

DesktopKiosk puede utilizar dos DesktopKioskCenter emparejados: intenta primero el centro preferido y puede recurrir al alternativo según el estado de la conexión y el tipo de solicitud. Ambos centros pueden operar y guardar información localmente; no es necesario que uno sea promovido para que el otro continúe trabajando.

Si ninguno de los centros está disponible, el kiosco no puede confirmar el acceso. El personal responsable debe revisar la red local y el estado de ambos centros.

Este documento describe el uso del kiosco. La administración de cuentas, equipos, catálogos y sincronización corresponde al operador de DesktopKioskCenter; consulta el [Manual de operación](https://github.com/mhz698a/DesktopKioskCenter/blob/feature/two-center-sync/docs/MANUAL_OPERACION.md) de la rama de trabajo.