# DesktopKiosk REST API

El cliente expone un servidor HTTP en el puerto **7085** para controlar el estado del kiosco.

## Seguridad

El token `UAQinformatizacion7085` viene integrado en el ejecutable. Al iniciar, DesktopKiosk crea `%APPDATA%\DesktopKiosk\settings.ini` si hace falta y guarda el token bajo `[security]` y `api_token`. Si encuentra una clave vacía o un token distinto al incluido en la versión ejecutable, lo reemplaza automáticamente. No se necesita configurar variables de entorno ni editar el archivo manualmente.

Por defecto escucha en `0.0.0.0`, es decir, en todas las interfaces IPv4. Para limitarlo a una interfaz concreta, define `DESKTOPKIOSK_HTTP_BIND` con la dirección IPv4 correspondiente. El cliente no crea ni modifica reglas del Firewall de Windows: esa configuración queda a cargo del instalador. El instalador debe establecer una regla de entrada para el ejecutable y TCP 7085 antes del primer inicio, habilitando solo los perfiles necesarios y restringiendo las direcciones remotas cuando corresponda.

Cada petición POST requiere:

`Authorization: Bearer UAQinformatizacion7085`

Los nombres de los encabezados HTTP se procesan sin distinguir mayúsculas y minúsculas, conforme a HTTP.

No se acepta desbloqueo anónimo.

## Inicialización segura del kiosco

DesktopKiosk no activa el heartbeat ni el servidor HTTP hasta que WebView2 crea el entorno y el controlador, registra sus eventos y termina de cargar correctamente la página inicial.

Si Qt no puede crear la aplicación gráfica, detectar una pantalla o preparar la ventana de sesión, el proceso termina con código de error. Si WebView2 devuelve un HRESULT fallido, la navegación inicial falla o el entorno no responde, se muestra un diagnóstico y se destruye la ventana principal para finalizar el proceso. La inicialización de WebView2 tiene un límite de 30 segundos; al vencer, el kiosco también se cierra con código de error.

Los objetos COM de WebView2 se liberan y `CoUninitialize` se ejecuta en el mismo hilo STA que inicializó COM. Los errores de navegaciones posteriores al arranque se registran en el diagnóstico y no se confunden con un fallo de inicialización.

## Protección del servidor HTTP

El procesamiento de clientes utiliza un conjunto fijo de **16 workers** y una cola limitada a **128 conexiones pendientes**. Cada socket cliente tiene un timeout de lectura y escritura de **5 segundos**.

El servidor escucha por defecto en `0.0.0.0:7085`, por lo que no está vinculado a una sola PC de control ni filtra las conexiones por IP de origen. Varios equipos con acceso al puerto pueden enviar órdenes al mismo DesktopKiosk; el límite de concurrencia se aplica al total de solicitudes recibidas, no al número de equipos emisores.

Esto evita que una conexión que permanezca abierta sin completar una petición bloquee indefinidamente el servidor y permite absorber ráfagas de hasta 128 conexiones en espera mientras los 16 workers procesan las solicitudes activas.

Las conexiones que superen la capacidad de la cola reciben una respuesta `503 Service Unavailable`.

## Endpoints

Todos son `POST`:

- `/api/kiosk/unlock`
- `/api/kiosk/lock`
- `/api/kiosk/close`
- `/api/kiosk/receive`

Las rutas de control y recepción devuelven `202 Accepted` al completarse.

Ejemplo desde PowerShell:

```powershell
$headers = @{ Authorization = "Bearer UAQinformatizacion7085" }

Invoke-WebRequest -Method POST -Uri "http://127.0.0.1:7085/api/kiosk/unlock" -Headers $headers
```

Para control remoto, configura `DESKTOPKIOSK_HTTP_BIND` si quieres limitar la interfaz. La regla de entrada correspondiente debe instalarse desde el instalador y limitar el acceso a los equipos autorizados.

### Iniciar una sesión asignada por el administrador

DesktopKioskCenter puede asignar una sesión a un alumno interno, docente, administrativo o una persona de público en general mediante:

`POST /api/kiosk/assigned-session`

La ruta requiere el mismo encabezado Bearer que el resto de las peticiones POST:

~~~http
POST /api/kiosk/assigned-session
Authorization: Bearer UAQinformatizacion7085
Content-Type: application/json

{
  "action": "assign_session",
  "data": {
    "display_name": "Andrea López",
    "identifier": "andrea@example.com",
    "user_type": "Público en general"
  }
}
~~~

El servidor valida la acción, el nombre, el identificador y que `user_type` sea exactamente `Alumno interno` o `Público en general`. Si los datos son válidos, devuelve `202 Accepted`, desbloquea el kiosco e inicia una sesión nueva atribuida a `display_name`. El panel flotante **SESIÓN ACTIVA** muestra ese nombre en lugar del usuario Windows local y reinicia el contador de sesión. Si ya existía otra sesión, la asignación la reemplaza y reinicia su tiempo.

Un JSON mal formado, una identidad incompleta o un tipo no admitido devuelve `400 Bad Request`; un token incorrecto devuelve `401 Unauthorized`. Este endpoint está destinado a la red administrativa confiable del Centro y no sustituye un sistema de contraseñas o autenticación individual.

## WebView2

Los mensajes `postMessage` se validan contra:

1. El origen de la página cargada por DesktopKiosk.
2. Un objeto JSON que contenga una acción conocida.
3. Las acciones permitidas: `unlock`, `lock` y `close`.

Las acciones se publican al hilo de UI mediante mensajes `WM_APP`; el código HTTP no modifica directamente el estado de la ventana. WebView2 deshabilita de forma nativa DevTools y sus menús contextuales predeterminados; la página también cancela el menú contextual y los atajos de teclado habituales para abrir herramientas de desarrollo.

## Bloqueo por inactividad

Mientras el kiosco está desbloqueado, la aplicación consulta la última entrada de teclado o mouse de la sesión de Windows con `GetLastInputInfo`. El contador se inicializa en el momento de cada desbloqueo o asignación de sesión; por eso, la inactividad que ocurrió antes de recibir una orden remota no se acumula sobre la sesión nueva. A los **180 segundos** sin actividad posterior al desbloqueo muestra un aviso no bloqueante que indica que quedan dos minutos. Si la inactividad continúa hasta **300 segundos**, el kiosco se bloquea y vuelve a la pantalla de acceso. Cualquier nueva entrada de teclado o mouse reinicia el cómputo y oculta el aviso si ya se había mostrado.


La clase `DesktopKioskSessionWindow` se registra una sola vez durante la inicialización de la aplicación. Esto permite crear y destruir la ventana de sesión repetidamente sin intentar registrar nuevamente la misma clase cada vez que se desbloquea el kiosco.

## Pantalla completa

La ventana principal se crea como `WS_POPUP` y se ajusta al rectángulo del monitor principal. WebView2 utiliza todo el área cliente disponible.

Ante `WM_DISPLAYCHANGE` o `WM_DPICHANGED`, la aplicación vuelve a calcular el rectángulo del monitor y reaplica la configuración de pantalla completa para mantener el kiosco ajustado a la configuración actual de pantalla.


## Registrar o actualizar las direcciones de ambos centros

DesktopKioskCenter envía un POST a **http://<IP_DEL_KIOSCO>:7085/api/kiosk/receive** con el encabezado Content-Type: application/json y el token Bearer `UAQinformatizacion7085`. El cuerpo admite las dos direcciones:

~~~json
{
  "action": "receive",
  "data": {
    "primary_center_ip": "192.168.1.10",
    "secondary_center_ip": "192.168.1.11",
    "cluster_epoch": 2
  }
}
~~~

`primary_center_ip` es obligatorio y debe ser una dirección IPv4. `secondary_center_ip` es opcional; cuando se envía vacío, se elimina cualquier dirección secundaria anterior. Para compatibilidad con versiones anteriores, el cliente también acepta `server_control_ip` como alias de la dirección principal.

Las direcciones se guardan en **%APPDATA%\\DesktopKiosk\\settings.ini**:

~~~ini
[network]
primary_center_ip=192.168.1.10
secondary_center_ip=192.168.1.11
server_control_ip=192.168.1.10
center_epoch=2
~~~

La clave antigua `server_control_ip` permanece alineada con el principal para que las versiones anteriores de DesktopKiosk sigan encontrando la dirección conocida. Las versiones nuevas utilizan primero `primary_center_ip` y después `secondary_center_ip`; si no encuentran la clave nueva del principal, recurren a `server_control_ip`. `center_epoch` guarda la generación de autoridad más reciente que recibió el kiosco.

El campo opcional `cluster_epoch` debe ser un entero no negativo. Una configuración válida actualiza las IP y la generación en `settings.ini`. Una configuración antigua (sin generación o con un valor menor que el ya guardado) se rechaza con HTTP 409 y `error=stale_center_configuration`; así una computadora que conserve el rol anterior no puede sobrescribir la configuración más nueva. Direcciones inválidas producen 400 Bad Request; un fallo al escribir el archivo produce 500 Internal Server Error; un token incorrecto produce 401 Unauthorized.

Ejemplo desde PowerShell:

~~~powershell
$headers = @{
    Authorization = "Bearer UAQinformatizacion7085"
    "Content-Type" = "application/json"
}
$body = @{
    action = "receive"
    data = @{
        primary_center_ip = "192.168.1.10"
        secondary_center_ip = "192.168.1.11"
    }
} | ConvertTo-Json -Depth 3

Invoke-RestMethod -Method POST -Uri "http://127.0.0.1:7085/api/kiosk/receive" -Headers $headers -Body $body
~~~

## Token de la instalación

El ejecutable usa el token integrado `UAQinformatizacion7085`. En cada inicio lo compara con el valor de `%APPDATA%\DesktopKiosk\settings.ini` y escribe el valor integrado si la clave falta o contiene otro token:

~~~ini
[security]
api_token=UAQinformatizacion7085
~~~

El token es común para todas las instalaciones de esta versión y no debe considerarse un secreto fuerte. El instalador debe limitar el puerto 7085 en el Firewall de Windows a los equipos autorizados.

## Comunicación con dos DesktopKioskCenter

El kiosco puede almacenar la dirección IPv4 del centro principal, la del centro secundario y la generación de autoridad más reciente (`center_epoch`). Para login, registro y consulta de catálogos, intenta primero el principal e incluye `X-Center-Epoch` en la solicitud. Si el centro devuelve el HTTP 409 específico `error=center_epoch_stale`, significa que ese servidor pertenece a una generación anterior y el kiosco intenta el siguiente centro. Una respuesta HTTP normal, incluso un 4xx o 5xx de la aplicación, es definitiva: la misma mutación no se reenvía, evitando duplicar registros cuando el primer centro sí procesó la operación.

El heartbeat utiliza el mismo orden y la misma regla de generación. Cada intento se realiza en segundo plano y no bloquea la interfaz del kiosco. Un fallo de conectividad no promueve automáticamente una réplica; un administrador debe completar primero la promoción manual en DesktopKioskCenter y después distribuir las nuevas direcciones y la generación.

Las direcciones y la generación se distribuyen desde **Equipos > Enviar IP a todas las PCs** o desde el editor de un equipo. El principal envía su propia IP como principal y la IP emparejada como secundaria. Después de una promoción temporal, la réplica promovida se anuncia como principal, la dirección del antiguo principal queda como secundaria y la generación aumenta.

## Comunicación con DesktopKioskCenter

El inicio de sesión y los registros no pasan por un endpoint HTTP adicional de DesktopKiosk. El JavaScript de WebView2 envía una solicitud mediante `window.chrome.webview.postMessage`; C++ lee `[network] server_control_ip` de `%APPDATA%\DesktopKiosk\settings.ini`, ejecuta la petición HTTP al servidor central y publica la respuesta de vuelta por el mismo canal WebView2. No se añade una ruta HTTP local para las solicitudes de login o registro.

DesktopKiosk envía un heartbeat mediante `POST /api/v1/health` cada segundo, desde un hilo en segundo plano y con un timeout breve para no bloquear la interfaz. El estado enviado es `1` cuando el kiosco está disponible, `2` cuando hay una sesión activa y `3` cuando esa sesión supera 180 segundos sin teclado o mouse. `time_string` contiene el tiempo transcurrido de la sesión en formato `HH:MM:SS`. El cliente no envía su IP en el JSON: el centro identifica el equipo mediante la IP de origen de la conexión. El estado `0` (Sin conexión) lo asigna el centro cuando pasan 4 segundos sin recibir heartbeats. Las operaciones de login y registro se envían directamente a sus rutas funcionales, sin una petición GET de health previa. La interfaz mantiene un timeout de 20 segundos para esas operaciones. La API central actual no requiere un token Bearer para estas rutas; DesktopKiosk envía el encabezado `X-Kiosk-Name`.

Rutas de la API central implementadas en `DesktopKioskCenter/api_server.py`:

- Inicio de sesión: `POST /api/v1/auth-client-pc/login`
- Registro de alumno: `POST /api/v1/users/register/alumno`
- Registro de docente o administrativo: `POST /api/v1/users/register/personal`
- Registro de externo: `POST /api/v1/users/register/externo`
- Catálogo de facultades para los formularios: `GET /api/v1/catalog/faculties`
- Catálogo de tipos de usuario externo y universidades: `GET /api/v1/catalog/external-users`
- Heartbeat/estado del kiosco: `POST /api/v1/health`

Las solicitudes POST usan el cuerpo JSON que espera la API central, con las claves de primer nivel `action` y `data`. Los catálogos se consultan mediante GET: el de facultades se comparte entre alumnos, docentes y administrativos; el de tipos de usuario externo y universidades alimenta el formulario de registro de externos. DesktopKiosk vuelve a consultar este último al abrir ese formulario, de modo que los cambios hechos en DesktopKioskCenter no requieren reinstalar el kiosco. En inicio de sesión, `data.usuario` acepta correo electrónico, expediente de alumno o número de empleado de docente/administrativo; los nombres no se usan para identificar cuentas.

Los registros de personal incluyen nombres, apellidos, correo, tipo (Docente o Administrativo), facultad y número de empleado. Este último es el identificador institucional equivalente al expediente del alumno. El centro mantiene la unicidad del correo y evita que un número de empleado coincida con un expediente de alumno.


~~~json
{
  "action": "unlock_login",
  "data": {
    "usuario": "alumno@example.com",
    "contrasena": ".alumno@example.com"
  }
}
~~~

La API devuelve `unlocked` y `message`. DesktopKiosk desbloquea el kiosco cuando el login es aceptado o cuando un registro nuevo termina correctamente (HTTP satisfactorio y `unlocked: true`). Tras registrar, la interfaz vuelve a la pestaña de inicio de sesión, limpia los campos y desbloquea sin exigir un segundo login. Las respuestas negativas muestran `message` con `showAlertModal()` y conservan la pestaña y los datos del formulario; los errores y registros duplicados no desbloquean el kiosco.

Errores de conectividad:

- Si no hay una IP IPv4 válida en `[network] server_control_ip`, C++ comunica: `Este cliente no conoce el servidor central, contacte con el administrador de este equipo`.
- Si la operación de login o registro no obtiene respuesta dentro del timeout o el servidor central deja de responder, C++ comunica: `No se encontro el servidor central, contacte con el administrador de este equipo`.

Las alertas se renderizan con `showAlertModal()`; no se utiliza `alert()` nativo de WebView2.


## Bloqueo de atajos del kiosco

DesktopKiosk instala un hook de teclado de bajo nivel mientras se ejecuta. El hook solo suprime combinaciones cuando la ventana en primer plano pertenece al proceso de DesktopKiosk; en el resto de aplicaciones deja pasar los eventos. No requiere privilegios de administrador. Se bloquean la tecla Windows, Ctrl+Esc y Alt+Tab. Alt+F4 se intercepta aparte mediante el evento nativo `AcceleratorKeyPressed` del controlador WebView2 y se marca como manejado.

Ctrl+Shift+Esc se deja pasar de forma explícita. Ctrl+Alt+Supr tampoco se intercepta: es una secuencia segura de Windows que una aplicación de usuario no puede bloquear mediante este hook. Como protección adicional, la ventana nativa ignora mensajes `WM_CLOSE` no autorizados, incluso si Alt+F4 llega a la capa Win32 antes de que WebView2 esté listo; el cierre solicitado por la API usa un mensaje interno dedicado. Si el hook no puede instalarse, DesktopKiosk no inicia la interfaz del kiosco.


## Control remoto de energía de Windows

El endpoint autenticado `POST /api/kiosk/pc-control` permite solicitar apagado o reinicio desde DesktopKioskCenter. Requiere el encabezado `Authorization: Bearer <token configurado>` como las demás rutas POST y un cuerpo JSON con una de las acciones permitidas:

~~~json
{ "action": "shutdown-pc" }
~~~

~~~json
{ "action": "restart-pc" }
~~~

Las acciones válidas son exactamente `shutdown-pc` y `restart-pc`. Una solicitud válida devuelve `202 Accepted`; un JSON inválido o una acción no admitida devuelven `400 Bad Request`, y un token incorrecto devuelve `401 Unauthorized`. La interfaz de DesktopKioskCenter solicita confirmación antes de enviar estas operaciones. El cliente intenta habilitar el privilegio de Windows `SE_SHUTDOWN_NAME`; si la cuenta de ejecución no dispone del permiso requerido, muestra un error y Windows no se apagará ni reiniciará.

## Menú del administrador

En la pantalla de inicio de sesión, el usuario `%admin7085%` con contraseña `.%admin7085%` abre el diálogo modal de administrador en lugar de desbloquear automáticamente. El diálogo ofrece `Desbloquear` y `Cerrar Kiosko`; el segundo solicita confirmación antes de cerrar el cliente.


## Tiempo de espera entre centros

Cuando hay dos direcciones configuradas, el cliente concede al centro principal sus **19 segundos completos** para contestar. La presencia de una dirección secundaria ya no divide ese tiempo. Si el principal no responde a nivel de transporte, o informa que su generación de autoridad quedó obsoleta, el cliente intenta el centro secundario con una ventana independiente de hasta **6 segundos**. Una respuesta HTTP normal del principal, incluidos errores de validación o almacenamiento, es autoritativa y no provoca un segundo POST.
