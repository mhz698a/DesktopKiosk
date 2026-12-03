# DesktopKiosk

DesktopKiosk es una aplicación de kiosco para Windows diseñada para restringir el uso del equipo a una interfaz segura y controlada. Muestra un panel web de acceso, gestiona el bloqueo/desbloqueo del sistema, supervisa la inactividad y se comunica con DesktopKioskCenter para autenticación, registro y monitoreo. Puede conectarse a dos centros emparejados en modo activo-activo.

## Características

- Modo kiosco completo con ventana en pantalla completa
- Bloqueo de accesos no autorizados y atajos del sistema
- Interfaz web integrada con HTML, CSS y JavaScript
- Validación de inicio de sesión mediante DesktopKioskCenter y compatibilidad con los endpoints de registro de usuarios
- Comunicación REST en el puerto 7085 con uno o dos DesktopKioskCenter
- Dirección preferida y dirección alternativa para mantener la conexión si un centro no está disponible
- Compatibilidad con la clave de configuración heredada `server_control_ip`
- Monitoreo de inactividad con advertencias y bloqueo automático
- Integración con WebView2 para renderizado de la interfaz
- Control remoto de apagado/reinicio del equipo
- Menú administrativo local para gestión del kiosco

## Stack tecnológico

- C++17
- Qt 6
- WebView2
- CMake
- Windows API
- HTML/CSS/JavaScript

## Requisitos

- Windows 10/11
- CMake 3.20 o superior
- Qt 6.11.2 (o compatible)
- Visual Studio 2022
- WebView2 runtime o SDK disponible en el proyecto
- Compilador MSVC

## Estructura del proyecto

```text
DesktopKiosk/
├── CMakeLists.txt
├── docs/
│   ├── MANUAL_USUARIO.md
│   └── REST.md
├── extern/
│   └── webview2/
├── src/
│   ├── HttpServer.cpp
│   ├── HttpServer.h
│   ├── KioskMessages.h
│   ├── SessionWindow.cpp
│   ├── SessionWindow.h
│   ├── SystemUtils.cpp
│   ├── SystemUtils.h
│   ├── WebViewManager.cpp
│   ├── WebViewManager.h
│   ├── main.cpp
│   ├── resources.h
│   ├── resources.rc
│   └── app_icon.ico
├── web/
│   ├── app.js
│   ├── index.html
│   ├── style.css
│   └── imgs/
├── .gitignore
└── README.md
```

## Compilación

1. Clona el repositorio:

```bash
git clone https://github.com/mhz698a/DesktopKiosk.git
cd DesktopKiosk
```

2. Crea un directorio de compilación:

```bash
mkdir build
cd build
```

3. Configura el proyecto con CMake:

```bash
cmake .. -G "Visual Studio 17 2022"
```

4. Compila la solución:

```bash
cmake --build . --config Release
```

5. Ejecuta la aplicación compilada.

> Nota: El proyecto está preparado para compilarse en Windows y hace uso de rutas específicas de Qt en CMake. Si tu entorno no coincide con la configuración actual, será necesario ajustar la ruta de `windeployqt` y la instalación de Qt.

## Compilación del instalador en GitHub

El workflow **Windows build** compila DesktopKiosk para Windows x64 y genera
`Output/Installer_DesktopKiosk.exe`. Se ejecuta al abrir o actualizar una PR
hacia `main`, al actualizar `main` y también puede iniciarse manualmente
desde **Actions → Windows build → Run workflow**.

Al terminar correctamente, descarga el instalador desde la sección **Artifacts**
de la ejecución. El workflow prepara Qt 6.11.2, restaura el SDK nativo de
WebView2 desde NuGet y compila el instalador con Inno Setup.

## Uso

La aplicación inicializa un kiosco en pantalla completa y muestra una interfaz web localizada en la carpeta `web/`. Desde ahí, el usuario puede:

- iniciar sesión seleccionando Alumnos UAQ, Docentes/Administrativos UAQ o Público General
- utilizar expediente, clave de empleado o datos personales según la categoría
- omitir la contraseña; el Centro valida los datos de la categoría y el registro
- utilizar los comandos administrativos locales en cualquiera de las dos categorías UAQ
- interactuar con el sistema mediante la API central

El procedimiento de acceso, los datos por categoría, los comandos administrativos, el bloqueo por inactividad y los avisos de conexión están descritos en el [Manual de usuario](docs/MANUAL_USUARIO.md). Las altas de cuentas se realizan desde DesktopKioskCenter.

Cuando Windows inicia sesión, la tarea programada abre DesktopKiosk y muestra un diálogo Qt con una cuenta regresiva de 45 segundos antes de inicializar WebView2. Este comportamiento solo se activa mediante el argumento reservado de la tarea; al abrir DesktopKiosk manualmente, el inicio es inmediato.

Durante la ejecución, la app:

- controla el estado del kiosco
- bloquea accesos directos peligrosos
- evita cierres no autorizados
- monitoriza la inactividad
- comunica el estado del equipo a un servidor central

## Conexión con dos DesktopKioskCenter

DesktopKiosk admite dos direcciones IPv4: una **preferida** y otra **alternativa**. No asigna autoridad a ninguno de los centros. Ambos DesktopKioskCenter emparejados aceptan registros en sus propias bases SQLite, incluso cuando el otro está desconectado; la sincronización bidireccional ocurre entre los centros cuando se recupera la comunicación.

Cada Centro distribuye su propia IP como preferida y la IP del centro vinculado como alternativa desde **Equipos > Enviar direcciones de los centros a todas las PCs**. El kiosco guarda ambas direcciones en:

```ini
%APPDATA%\DesktopKiosk\settings.ini

[network]
primary_center_ip=192.168.1.10
secondary_center_ip=192.168.1.11
server_control_ip=192.168.1.10
```

En este contrato, `primary_center_ip` significa dirección preferida, no autoridad principal. `server_control_ip` se conserva como alias para instalaciones y ejecutables anteriores.

Para login y registro, el cliente solo intenta el Centro alternativo cuando no pudo completar el envío HTTP al preferido. Si el POST completo se envió pero se perdió la respuesta, no repite la operación porque el primer Centro podría haber guardado el registro; el resultado se informa como no confirmado. Las consultas GET de catálogos y los heartbeats sí pueden continuar en el alternativo cuando no reciben respuesta.

La guía de transporte, los endpoints y los casos de error están en [docs/REST.md](docs/REST.md).

## API REST

El proyecto incluye un servidor HTTP local en el puerto `7085`. La documentación detallada de los endpoints está en:

- `docs/REST.md`

La API se usa para controlar el kiosco, recibir datos del servidor central y gestionar acciones como:

- desbloquear
- bloquear
- cerrar
- registrar las direcciones preferida y alternativa de los centros
- reinicio o apagado del sistema

## Seguridad

DesktopKiosk implementa varios mecanismos para reducir la posibilidad de salida del modo kiosco:

- bloqueo de combinaciones como Windows, Alt+Tab, Ctrl+Esc y otras secuencias de acceso
- ventana en modo fullscreen tipo `WS_POPUP`
- manejo de cierre de ventana restringido
- validación de mensajes desde la interfaz web
- control de autenticación por token y validación de peticiones HTTP

## Documentación adicional

Consulta:

- [Manual de usuario de DesktopKiosk](docs/Manual_de_usuario_DesktopKiosk.md) para el uso cotidiano del kiosco.

- `docs/REST.md` para la referencia de la REST API
- `web/` para la interfaz gráfica
- `src/` para la lógica del cliente Windows

## Estado del proyecto

Este proyecto está enfocado a uso institucional o empresarial en entornos controlados. Está pensado para ejecutarse en estaciones Windows con acceso limitado y supervisión central.

## Licencia

Este repositorio no incluye un archivo de licencia visible en la raíz. Si deseas publicar o distribuir el proyecto públicamente, se recomienda agregar una licencia adecuada antes de compartirlo abiertamente.

## Autor

- mhz698a
