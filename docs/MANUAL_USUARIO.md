# Manual de usuario — DesktopKiosk

## 1. ¿Para qué sirve?

DesktopKiosk es la pantalla de acceso del equipo. Permite iniciar sesión o registrar a alumnos, personal universitario y usuarios externos. Después de validar la operación con DesktopKioskCenter, el kiosco se habilita para utilizar la computadora.

## 2. Iniciar sesión

1. En la pantalla **Inicio de sesión**, escribe el identificador con el que estás registrado. Puede ser tu correo electrónico, expediente o número de empleado.
2. En **Contraseña**, escribe un punto seguido del mismo identificador.
3. Pulsa **Iniciar sesión** y espera la respuesta.

Ejemplos:

| Identificador | Contraseña |
| --- | --- |
| `123456` (expediente o número de empleado) | `.123456` |
| `alguien@ejemplo.edu` | `.alguien@ejemplo.edu` |

El nombre y los apellidos no sustituyen al identificador. Si el sistema indica que el usuario no está registrado, solicita al personal responsable que revise tu registro.

## 3. Registrarse

En la pantalla del kiosco selecciona el formulario que corresponda. Completa todos los campos visibles y pulsa **Registrarse**.

### Alumnos internos

Se solicitan:

- Nombres y apellidos.
- Facultad.
- Expediente, únicamente con números.
- Correo electrónico válido.

### Docentes y administrativos

Se solicitan:

- Tipo de personal: **Docente** o **Administrativo**.
- Nombres y apellidos.
- Facultad o unidad de adscripción.
- Número de empleado, únicamente con números.
- Correo electrónico válido.

### Usuarios externos

Se solicitan nombres, apellidos, correo electrónico y tipo de usuario. Para los tipos que lo requieren, también se debe seleccionar la institución de procedencia. La lista de tipos y universidades se obtiene del catálogo administrado por DesktopKioskCenter.

### Qué ocurre después del registro

Cuando DesktopKioskCenter confirma que el registro se guardó, el kiosco se habilita automáticamente. No es necesario iniciar sesión otra vez en ese momento. El nuevo registro podrá utilizarse posteriormente con el identificador correspondiente y su contraseña en el formato indicado en la sección 2.

El correo electrónico debe ser válido y no estar registrado previamente. El expediente y el número de empleado deben contener solo dígitos. Si aparece un aviso de duplicidad, no intentes crear el mismo registro con datos ligeramente diferentes; solicita al personal responsable que revise la información existente.

## 4. Mientras utilizas el equipo

- El kiosco funciona en pantalla completa y restringe los accesos directos y menús que podrían cerrar la aplicación.
- Después de **3 minutos sin actividad** aparece un aviso de inactividad.
- Después de **5 minutos sin actividad**, el kiosco vuelve al estado bloqueado.
- Para continuar después del bloqueo, vuelve a realizar el proceso de acceso autorizado.

## 5. Avisos y problemas habituales

| Aviso o situación | Qué hacer |
| --- | --- |
| Contraseña incorrecta | Comprueba que comience con un punto y que después tenga exactamente el mismo correo, expediente o número de empleado que escribiste como identificador. |
| Faltan campos | Completa todos los campos visibles. Si el formulario externo no solicita universidad, el tipo elegido no la requiere. |
| Correo o identificador duplicado | No vuelvas a registrar a la misma persona. Pide al operador que revise el registro en DesktopKioskCenter. |
| No se encuentra el servidor central o no hay conexión | Avisa al operador. El kiosco necesita comunicarse con al menos uno de los centros para validar el acceso o guardar un registro. |
| El resultado de una operación no queda confirmado | No repitas varias veces el registro. El operador puede revisar **Logs de peticiones** en DesktopKioskCenter para comprobar si la solicitud llegó a guardarse. |

Si una operación falla, el formulario conserva los datos mientras permanezcas en esa pestaña. Cambiar de pestaña puede limpiar el formulario después de pedir confirmación; no lo hagas antes de comunicar el problema al operador.

## 6. Información para el personal responsable

DesktopKiosk puede comunicarse con dos DesktopKioskCenter emparejados. El kiosco intenta utilizar primero el centro preferido y puede recurrir al alternativo según el tipo de solicitud y el estado de la conexión. Los dos centros aceptan registros localmente; ninguno necesita ser promovido para que el otro pueda seguir trabajando.

Cuando el kiosco no logra comunicarse con ningún centro, no puede confirmar un inicio de sesión ni un registro. Comprueba la conectividad de red y el estado de ambos centros antes de volver a intentar la operación.

Este documento describe el uso de la pantalla del kiosco. La administración de equipos, usuarios, catálogos y sincronización corresponde al operador de DesktopKioskCenter.