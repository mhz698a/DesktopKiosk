# Manual de usuario — DesktopKiosk

## 1. Acceder al kiosco

DesktopKiosk mantiene la computadora bloqueada hasta que DesktopKioskCenter confirma que los datos corresponden a un registro existente.

1. En **Inicio de sesión**, selecciona tu categoría.
2. Completa los datos solicitados.
3. Pulsa **Iniciar sesión** y espera la respuesta del Centro.

| Categoría | Datos de acceso |
| --- | --- |
| **Alumnos UAQ** | Expediente. Si el Centro muestra el Correo Institucional, también debes completarlo; si está oculto, basta el expediente. |
| **Docentes/Administrativos UAQ** | Clave de empleado. Si el Centro muestra el Correo Institucional, también debes completarlo; si está oculto, basta la clave de empleado. |
| **Público General** | Nombres, apellidos y Correo Electrónico personal. |

No existe un campo de contraseña. El expediente y la clave de empleado deben corresponder a un registro del Centro. Para Público General, los nombres, apellidos y correo deben coincidir con el registro existente.

## 2. Registro de una cuenta

Las altas de cuentas las realiza el operador desde **DesktopKioskCenter**.

- **Alumnos UAQ:** nombres, apellidos, facultad y expediente. El Correo Institucional es opcional.
- **Docentes/Administrativos UAQ:** nombres, apellidos, tipo de personal, facultad y clave de empleado. El Correo Institucional es opcional.
- **Público General:** nombres, apellidos y Correo Electrónico personal.

El operador puede mostrar u ocultar el Correo Institucional para ambas categorías UAQ desde **DesktopKioskCenter > Equipos > Opciones del kiosco**. La opción está desactivada de forma predeterminada.

## 3. Comandos administrativos locales

Introduce estos comandos en el campo de expediente o clave de empleado, tras seleccionar cualquiera de las dos categorías UAQ:

- `%admin7085%`: abre el menú del administrador.
- `%end7085%`: cierra el kiosco.

No requieren contraseña y no se admiten en Público General.

## 4. Mientras utilizas el equipo

- El kiosco funciona en pantalla completa y restringe los accesos directos y menús que podrían cerrar la aplicación.
- Después de **3 minutos sin actividad** aparece un aviso de inactividad.
- Después de **5 minutos sin actividad**, el kiosco vuelve al estado bloqueado.
- Para continuar después del bloqueo, realiza de nuevo el proceso de acceso autorizado.

## 5. Avisos y problemas habituales

| Aviso o situación | Qué hacer |
| --- | --- |
| Usuario no registrado | Solicita al operador que revise o cree tu cuenta en DesktopKioskCenter. |
| Datos no coinciden | Verifica la categoría y los datos que el operador registró. |
| No se encuentra el servidor central o no hay conexión | Avisa al operador. El kiosco necesita comunicarse con al menos uno de los centros. |
| El resultado de un acceso no queda confirmado | No repitas continuamente el intento. El operador puede revisar **Logs de peticiones** en DesktopKioskCenter. |

## 6. Conexión con dos centros

DesktopKiosk puede utilizar dos DesktopKioskCenter emparejados. Intenta primero el centro preferido y puede recurrir al alternativo según el estado de la conexión y el tipo de solicitud. Ambos centros pueden operar y guardar información localmente.

Si ninguno de los centros está disponible, el kiosco no puede confirmar el acceso. El personal responsable debe revisar la red y el estado de ambos centros.
