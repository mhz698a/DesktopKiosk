// El kiosco no expone menú contextual ni atajos de herramientas de desarrollo.
document.addEventListener("contextmenu", (event) => {
    event.preventDefault();
});

document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const devToolsShortcut = key === "f12"
        || (event.ctrlKey && event.shiftKey && ["i", "j", "c"].includes(key))
        || (event.ctrlKey && key === "u");
    if (devToolsShortcut) {
        event.preventDefault();
        event.stopPropagation();
    }
}, true);

function sendLogWebview(datos) {
    if (window.chrome?.webview?.postMessage) { // if is webview2 c++
        window.chrome.webview.postMessage(datos);
    } else { // if is chrome
        console.log(datos);
    }
}

function resetToLoginTab() {
    // 1. Limpiar los campos de todos los paneles
    document.querySelectorAll('.tab-panel').forEach(panel => {
        clearPanelFields(panel);
    });

    // 2. Cambiar la vista al panel y botón de inicio de sesión de forma segura
    const loginPanel = document.getElementById('login-panel');
    const loginBtn = document.querySelector('.tabs-container .tab-btn');

    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

    loginPanel?.classList.add('active');
    loginBtn?.classList.add('active');
    applyLoginCategory();
}

document.addEventListener('DOMContentLoaded', () => {
    const clockBtn = document.getElementById('clock');
    if (clockBtn) {
        const updateClock = () => {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit'
            };

            let formattedDate = now.toLocaleDateString('es-ES', options);
            formattedDate = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
            clockBtn.textContent = formattedDate;
        };

        updateClock();
        setInterval(updateClock, 1000);
    }
});


function showAdminMenu() {
    const modal = document.getElementById("admin-menu-modal");
    if (!modal) return;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
}

function hideAdminMenu() {
    const modal = document.getElementById("admin-menu-modal");
    if (!modal) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
}

document.addEventListener("DOMContentLoaded", () => {
    const closeButton = document.getElementById("admin-menu-close");
    const unlockButton = document.getElementById("admin-menu-unlock");
    const closeKioskButton = document.getElementById("admin-menu-close-kiosk");

    closeButton?.addEventListener("click", hideAdminMenu);

    unlockButton?.addEventListener("click", () => {
        hideAdminMenu();
        sendLogWebview({ action: "unlock" });
    });

    closeKioskButton?.addEventListener("click", async () => {
        hideAdminMenu();
        const confirmed = await showConfirmModal(
            "¿Deseas cerrar este kiosco? La acción finalizará el programa del kiosco."
        );
        if (confirmed) {
            sendLogWebview({ action: "close" });
        } else {
            showAdminMenu();
        }
    });
});

const unlock_buttons = document.querySelectorAll('.unlock');

unlock_buttons.forEach(button => {
    button.addEventListener('click', async () => {
        if (!validarPanelActivo()) return;
        const activePanel = document.querySelector('.tab-panel.active');
        if (!activePanel) return;

        const panelId = activePanel.id;
        const formData = {};
        activePanel.querySelectorAll('input, select').forEach((input, index) => {
            const key = input.id || input.name || `campo_${index}`;
            formData[key] = input.value.trim();
        });

        if (panelId === "login-panel") {
            const category = document.querySelector(".login-category-tab.active")?.dataset.category || "";
            let identifier = "";
            let email = "";
            if (category === "alumnos_uaq") {
                identifier = formData["login-expediente"] || "";
                email = formData["login-student-email"] || "";
            } else if (category === "personal_uaq") {
                identifier = formData["login-employee-number"] || "";
                email = formData["login-staff-email"] || "";
            } else if (category === "publico_general") {
                identifier = formData["login-public-email"] || "";
                email = identifier;
                formData.nombres = formData["login-public-nombres"] || "";
                formData.apellidos = formData["login-public-apellidos"] || "";
            } else {
                await showAlertModal("Selecciona tu categoría de usuario.");
                return;
            }

            if (category !== "publico_general" && identifier === "%admin7085%") {
                resetToLoginTab();
                showAdminMenu();
                return;
            }
            if (category !== "publico_general" && identifier === "%end7085%") {
                await showAlertModal("Has Cerrado este Kiosko");
                sendLogWebview({ action: "close" });
                return;
            }

            formData.categoria = category;
            formData.identificador = identifier;
            formData.email = email;
        }

        let actionType = "unlock";
        if (panelId === "login-panel") actionType = "unlock_login";
        else if (panelId === "internos-panel") actionType = "registro_alumno";
        else if (panelId === "personal-panel") actionType = "registro_personal";
        else if (panelId === "externos-panel") actionType = "registro_externo";

        const serverResponse = await sendCentralRequest(actionType, formData);
        if (!serverResponse) return;
        if (actionType === "unlock_login") {
            await showAlertModal(
                serverResponse.message || "Sesión iniciada correctamente."
            );
        }
        resetToLoginTab();
        sendLogWebview({ action: "unlock", data: formData });
    });
});

const closeKioskBtn = document.getElementById("close");
if (closeKioskBtn) {
    document.getElementById("close").addEventListener("click", () => {
        sendLogWebview({
            action: "close"
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const facultySelects = [
        document.getElementById('facultad'),
        document.getElementById('facultad-personal')
    ].filter(Boolean);

    const facultadesUAQ = [
        "Facultad de Artes",
        "Facultad de Ciencias Naturales",
        "Facultad de Ciencias Políticas y Sociales",
        "Facultad de Contaduría y Administración",
        "Facultad de Derecho",
        "Facultad de Enfermería",
        "Facultad de Filosofía",
        "Facultad de Informática",
        "Facultad de Ingeniería",
        "Facultad de Lenguas y Letras",
        "Facultad de Medicina",
        "Facultad de Psicología y Educación",
        "Facultad de Química"
    ];

    facultySelects.forEach(select => {
        facultadesUAQ.forEach(facultad => {
            const option = document.createElement('option');
            option.value = facultad;
            option.textContent = facultad;
            select.appendChild(option);
        });
    });

    // La visibilidad del correo institucional depende de la configuración del Centro.
    loadKioskSettings();
    window.addEventListener("focus", loadKioskSettings);
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") loadKioskSettings();
    });
    window.setInterval(loadKioskSettings, 15000);
    loadFacultyCatalog();
    document.querySelectorAll(".login-category-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            applyLoginCategory(tab.dataset.category);
        });
    });
    applyLoginCategory();
});

const DEFAULT_EXTERNAL_USER_TYPES = [
    { name: "Estudiante Externo", requires_university: true },
    { name: "Trabajador Interno", requires_university: false },
    { name: "Público en general", requires_university: false }
];

const DEFAULT_UNIVERSITIES = [
    "Instituto Tecnológico de Querétaro (ITQ)",
    "Universidad Tecnológica de Querétaro (UTEQ)",
    "Universidad Politécnica de Querétaro (UPQ)",
    "Universidad Aeronáutica en Querétaro (UNAQ)",
    "Universidad Nacional Autónoma de México (UNAM - Campus Juriquilla)",
    "Universidad Tecnológica de San Juan del Río (UTSJR)",
    "Universidad Politécnica de Santa Rosa Jáuregui (UPSRJ)",
    "Escuela Normal Superior de Querétaro – ENSQ",
    "Tecnológico de Monterrey (Campus Querétaro)",
    "Universidad Anáhuac (Sede Querétaro)",
    "Universidad Tecnológica de México (UNITEC)",
    "Universidad Marista de Querétaro",
    "Universidad Cuauhtémoc (Plantel Querétaro)",
    "Arkansas State University (Campus Querétaro)",
    "Universidad de Estudios Avanzados (UNEA)",
    "Universidad Tecmilenio",
    "Otra institución externa"
];

let externalUserTypeCatalog = new Map();

function applyExternalUserCatalog(userTypes, universities) {
    const typeSelect = document.getElementById("tipo-usuario");
    const universitySelect = document.getElementById("universidad-ext");
    if (!typeSelect || !universitySelect) return;

    const selectedType = typeSelect.value;
    const selectedUniversity = universitySelect.value;
    const typePlaceholder = typeSelect.options[0]?.cloneNode(true);
    const universityPlaceholder = universitySelect.options[0]?.cloneNode(true);

    externalUserTypeCatalog = new Map(
        (Array.isArray(userTypes) ? userTypes : []).map(item => [
            String(item.name || "").trim().toLocaleLowerCase(),
            {
                name: String(item.name || "").trim(),
                requires_university: item.requires_university === true
            }
        ]).filter(([key, item]) => key && item.name)
    );

    typeSelect.innerHTML = "";
    if (typePlaceholder) typeSelect.appendChild(typePlaceholder);
    userTypes.forEach(item => {
        const name = String(item.name || "").trim();
        if (!name) return;
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        typeSelect.appendChild(option);
    });

    universitySelect.innerHTML = "";
    if (universityPlaceholder) universitySelect.appendChild(universityPlaceholder);
    universities.forEach(nameValue => {
        const name = String(nameValue || "").trim();
        if (!name) return;
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        universitySelect.appendChild(option);
    });

    const typeIndex = Array.from(typeSelect.options).findIndex(
        option => option.value === selectedType
    );
    typeSelect.selectedIndex = typeIndex >= 0 ? typeIndex : 0;
    const universityIndex = Array.from(universitySelect.options).findIndex(
        option => option.value === selectedUniversity
    );
    universitySelect.selectedIndex = universityIndex >= 0 ? universityIndex : 0;
    toggleUniversidad(typeSelect);
}

function toggleUniversidad(selectObj) {
    const uniGroup = document.getElementById("uni-group");
    const selectUniversidad = document.getElementById("universidad-ext");
    const typeName = String(selectObj?.value || "").trim().toLocaleLowerCase();
    const typeInfo = externalUserTypeCatalog.get(typeName);
    const requiresUniversity = typeInfo?.requires_university === true;

    if (uniGroup) {
        uniGroup.style.display = requiresUniversity ? "block" : "none";
    }
    if (selectUniversidad) {
        selectUniversidad.disabled = !requiresUniversity;
        if (!requiresUniversity) selectUniversidad.selectedIndex = 0;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Los valores locales permiten mostrar el formulario incluso antes de consultar
    // el catálogo central. El servidor reemplaza estos valores con AppData.
    applyExternalUserCatalog(DEFAULT_EXTERNAL_USER_TYPES, DEFAULT_UNIVERSITIES);
    loadExternalUserCatalog();
});

// Verificar que los campos visibles del panel activo no estén vacíos
function validarPanelActivo() {
    const activePanel = document.querySelector('.tab-panel.active');
    if (!activePanel) return true;

    const inputs = activePanel.querySelectorAll('input, select');
    let isValid = true;
    let mensajeError = 'Por favor, completa todos los campos requeridos.';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    inputs.forEach(input => {
        // Si el elemento o su contenedor están ocultos (display: none), se omite de la validación
        if (input.offsetParent === null) {
            input.classList.remove('error');
            return;
        }

        if (input.dataset.optional === "true" && !input.value.trim()) {
            input.classList.remove('error');
            return;
        }

        if (!input.value.trim() || (input.tagName === 'SELECT' && input.selectedIndex === 0)) {
            input.classList.add('error');
            isValid = false;
        } else if (input.type === 'email' && !emailRegex.test(input.value.trim())) {
            input.classList.add('error');
            isValid = false;
            mensajeError = 'Por favor, ingresa un correo electrónico válido.';
        } else {
            input.classList.remove('error');
        }
    });

    if (!isValid) {
        showAlertModal(mensajeError);
    }

    return isValid;
}

// Comprobar si hay datos ingresados en un panel
function hasPanelData(panel) {
    const inputs = panel.querySelectorAll('input, select');
    for (let input of inputs) {
        if (input.tagName === 'SELECT') {
            if (input.selectedIndex > 0) return true;
        } else if (input.value.trim() !== '') {
            return true;
        }
    }
    return false;
}

// Limpiar campos y remover errores de un panel
function clearPanelFields(panel) {
    const inputs = panel.querySelectorAll('input, select');
    inputs.forEach(input => {
        if (input.tagName === 'SELECT') {
            input.selectedIndex = 0;
        } else {
            input.value = '';
        }
        input.classList.remove('error');
    });
}

// -------------------------------------------------------------

// Función para mostrar el modal de confirmación personalizado (reemplaza a confirm())
function showConfirmModal(message) {
    return new Promise((resolve) => {
        const modal = document.getElementById('confirm-modal');
        const msgElement = document.getElementById('confirm-message');
        const btnOk = document.getElementById('confirm-ok');
        const btnCancel = document.getElementById('confirm-cancel');

        msgElement.textContent = message;
        modal.classList.add('active');

        function cleanup(result) {
            modal.classList.remove('active');
            btnOk.removeEventListener('click', handleOk);
            btnCancel.removeEventListener('click', handleCancel);
            resolve(result);
        }

        const handleOk = () => cleanup(true);
        const handleCancel = () => cleanup(false);

        btnOk.addEventListener('click', handleOk, { once: true });
        btnCancel.addEventListener('click', handleCancel, { once: true });
    });
}

// WebView2 entrega la petición a C++; C++ devuelve el resultado por el mismo canal.
// C++ may spend 19 seconds on this kiosk's preferred center and up to 6 seconds on its linked alternate.
const CENTRAL_REQUEST_TIMEOUT_MS = 28000;
const pendingCentralRequests = new Map();
let centralRequestSequence = 0;

const CENTRAL_API_PATHS = {
    unlock_login: "/api/v1/auth-client-pc/login",
    registro_alumno: "/api/v1/users/register/alumno",
    registro_personal: "/api/v1/users/register/personal",
    registro_externo: "/api/v1/users/register/externo"
};

const serverIpAlertQueue = [];
let serverIpAlertQueueIsRunning = false;

async function queueServerIpReceivedAlert(message) {
    serverIpAlertQueue.push(message);
    if (serverIpAlertQueueIsRunning) return;

    serverIpAlertQueueIsRunning = true;
    try {
        while (serverIpAlertQueue.length > 0) {
            await showAlertModal(serverIpAlertQueue.shift());
        }
    } finally {
        serverIpAlertQueueIsRunning = false;
    }
}

if (window.chrome?.webview?.addEventListener) {
    window.chrome.webview.addEventListener("message", (event) => {
        const response = event.data;
        if (response?.type === "server-ip-received") {
            queueServerIpReceivedAlert(
                response.message
                || "La IP del servidor central se recibió y guardó correctamente."
            );
            return;
        }

        if (response?.type === "idle-warning") {
            const idleWarning = document.getElementById("idle-warning");
            if (idleWarning) {
                idleWarning.textContent = response.message
                    || "El kiosco se bloqueará en 2 minutos por inactividad. Mueva el mouse o pulse una tecla para cancelar el bloqueo.";
                idleWarning.classList.add("active");
                idleWarning.setAttribute("aria-hidden", "false");
            }
            return;
        }

        if (response?.type === "idle-warning-cleared") {
            const idleWarning = document.getElementById("idle-warning");
            if (idleWarning) {
                idleWarning.classList.remove("active");
                idleWarning.setAttribute("aria-hidden", "true");
                idleWarning.textContent = "";
            }
            return;
        }

        if (
            !response
            || response.type !== "central-api-response"
            || !response.requestId
        ) {
            return;
        }

        const pending = pendingCentralRequests.get(response.requestId);
        if (!pending) {
            return;
        }

        pendingCentralRequests.delete(response.requestId);
        pending.complete(response);
    });
}

function showLoadingModal(message = "Comunicando con el servidor central...") {
    const modal = document.getElementById("loadingModal");
    const messageElement = document.getElementById("loading-message");

    if (messageElement) {
        messageElement.textContent = message;
    }

    if (modal) {
        modal.setAttribute("aria-hidden", "false");
        modal.classList.add("active");
    }
}

function hideLoadingModal() {
    const modal = document.getElementById("loadingModal");
    if (modal) {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
    }
}

// Mecanismo reutilizable para GET/POST a cualquier ruta /api/v1/ del servidor central.
async function sendCentralApiRequest(method, path, payload = {}, options = {}) {
    const normalizedMethod = String(method || "GET").toUpperCase();
    const silent = options?.silent === true;
    if (
        !["GET", "POST"].includes(normalizedMethod)
        || typeof path !== "string"
        || !path.startsWith("/api/v1/")
        || path.includes("..")
    ) {
        if (!silent) {
            await showAlertModal("La solicitud al servidor central no es válida.");
        }
        return null;
    }

    if (!window.chrome?.webview?.postMessage) {
        if (!silent) {
            await showAlertModal(
                "No se encontro el servidor central, contacte con el administrador de este equipo"
            );
        }
        return null;
    }

    const requestId = String(Date.now()) + "-" + String(++centralRequestSequence);
    if (!silent) showLoadingModal();

    let response;
    try {
        response = await new Promise((resolve) => {
            const timeoutId = setTimeout(() => {
                pendingCentralRequests.delete(requestId);
                resolve({
                    transportError: "central_server_unavailable",
                    message: "No se encontro el servidor central, contacte con el administrador de este equipo"
                });
            }, CENTRAL_REQUEST_TIMEOUT_MS);

            pendingCentralRequests.set(requestId, {
                complete: (result) => {
                    clearTimeout(timeoutId);
                    resolve(result);
                }
            });

            try {
                window.chrome.webview.postMessage({
                    action: "central_api_request",
                    requestId,
                    method: normalizedMethod,
                    path,
                    payload
                });
            } catch (error) {
                clearTimeout(timeoutId);
                pendingCentralRequests.delete(requestId);
                resolve({
                    transportError: "central_server_unavailable",
                    message: "No se encontro el servidor central, contacte con el administrador de este equipo"
                });
            }
        });
    } finally {
        if (!silent) hideLoadingModal();
    }

    if (response?.transportError) {
        if (!silent) {
            await showAlertModal(
                response.message
                || "No se encontro el servidor central, contacte con el administrador de este equipo"
            );
        }
        return null;
    }

    const apiResponse = response?.data;
    if (!apiResponse || typeof apiResponse !== "object") {
        if (!silent) {
            await showAlertModal("El servidor central devolvió una respuesta inválida.");
        }
        return null;
    }

    if (
        typeof response.status !== "number"
        || response.status < 200
        || response.status >= 300
    ) {
        if (!silent) {
            await showAlertModal(
                apiResponse.message || "El servidor central rechazó la solicitud."
            );
        }
        return null;
    }

    return {
        status: response.status,
        data: apiResponse
    };
}

function applyLoginCategory(nextCategory = null) {
    const tabs = Array.from(document.querySelectorAll(".login-category-tab"));
    const selectedTab = nextCategory
        ? tabs.find(tab => tab.dataset.category === nextCategory)
        : tabs.find(tab => tab.classList.contains("active")) || tabs[0];

    if (!selectedTab) return;

    const category = selectedTab.dataset.category;
    const groups = {
        alumnos_uaq: "login-student-fields",
        personal_uaq: "login-staff-fields",
        publico_general: "login-public-fields"
    };

    tabs.forEach(tab => {
        const selected = tab === selectedTab;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", selected ? "true" : "false");
    });

    Object.entries(groups).forEach(([key, id]) => {
        const panel = document.getElementById(id);
        if (panel) panel.hidden = key !== category;
    });
}

let kioskSettingsRefreshInFlight = null;

async function loadKioskSettings() {
    if (kioskSettingsRefreshInFlight) {
        return kioskSettingsRefreshInFlight;
    }

    kioskSettingsRefreshInFlight = (async () => {
        const response = await sendCentralApiRequest(
            "GET", "/api/v1/kiosk-settings", {}, { silent: true }
        );
        if (!response || !response.data) return;

        const configuredValue = response.data.show_institutional_email;
        const normalizedValue = String(configuredValue ?? "").trim().toLowerCase();
        const show = configuredValue === true
            || configuredValue === 1
            || ["1", "true", "yes"].includes(normalizedValue);

        document.querySelectorAll(".institutional-email-group").forEach(group => {
            group.hidden = !show;
        });
    })();

    try {
        await kioskSettingsRefreshInFlight;
    } finally {
        kioskSettingsRefreshInFlight = null;
    }
}

async function loadExternalUserCatalog() {
    const response = await sendCentralApiRequest(
        "GET",
        "/api/v1/catalog/external-users",
        {},
        { silent: true }
    );
    const userTypes = response?.data?.user_types;
    const universities = response?.data?.universities;
    if (
        !Array.isArray(userTypes)
        || !Array.isArray(universities)
    ) {
        return;
    }
    applyExternalUserCatalog(userTypes, universities);
}

async function loadFacultyCatalog() {
    const response = await sendCentralApiRequest(
        "GET",
        "/api/v1/catalog/faculties",
        {},
        { silent: true }
    );
    const faculties = response?.data?.faculties;
    if (!Array.isArray(faculties) || faculties.length === 0) {
        return;
    }

    const selects = [
        document.getElementById("facultad"),
        document.getElementById("facultad-personal")
    ].filter(Boolean);

    selects.forEach(select => {
        const selectedValue = select.value;
        const placeholder = select.options[0]?.cloneNode(true);
        select.innerHTML = "";
        if (placeholder) {
            select.appendChild(placeholder);
        }

        faculties.forEach(faculty => {
            const name = String(faculty || "").trim();
            if (!name) return;
            const option = document.createElement("option");
            option.value = name;
            option.textContent = name;
            select.appendChild(option);
        });

        const selectedIndex = Array.from(select.options).findIndex(
            option => option.value === selectedValue
        );
        if (selectedIndex >= 0) {
            select.selectedIndex = selectedIndex;
        }
    });
}

// Traduce las acciones del kiosco a los endpoints existentes en api_server.py.
async function sendCentralRequest(action, data) {
    const path = CENTRAL_API_PATHS[action];
    if (!path) {
        await showAlertModal("El tipo de solicitud no está soportado.");
        return null;
    }

    const result = await sendCentralApiRequest("POST", path, { action, data });
    if (!result) {
        return null;
    }

    if (result.data.unlocked !== true) {
        await showAlertModal(
            result.data.message || "El servidor central rechazó la solicitud."
        );
        return null;
    }

    return result.data;
}

// Función para mostrar el modal personalizado de alerta
function showAlertModal(message) {
    return new Promise((resolve) => {
        const modal = document.getElementById('confirmAlertModal');
        const msgElement = document.getElementById('custom-modal-message');
        const btn = document.getElementById('custom-modal-btn');

        msgElement.textContent = message;
        modal.classList.add('active');

        const handleOk = () => {
            modal.classList.remove('active');
            btn.removeEventListener('click', handleOk);
            resolve();
        };

        btn.addEventListener('click', handleOk, { once: true });
    });
}

async function switchTab(evt, panelId) {
    const currentActivePanel = document.querySelector('.tab-panel.active');
    const targetPanel = document.getElementById(panelId);

    if (!targetPanel) return;
    if (currentActivePanel === targetPanel) return;

    if (currentActivePanel && hasPanelData(currentActivePanel)) {
        const msg = 'Tienes datos ingresados sin guardar. ¿Estás seguro de cambiar de pestaña? Se perderá la información.'
        const confirmar = await showConfirmModal(msg);
        if (!confirmar) return;
    }

    if (currentActivePanel) clearPanelFields(currentActivePanel);

    document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    targetPanel.classList.add('active');

    // Recarga los catálogos al abrir el formulario para reflejar cambios hechos
    // desde DesktopKioskCenter sin reinstalar ni reiniciar el kiosco.
    if (panelId === 'externos-panel') {
        loadExternalUserCatalog();
    }

    if (evt?.currentTarget) evt.currentTarget.classList.add('active');
}

// Validación y formato en tiempo real para campos de nombres y apellidos en registros
document.addEventListener('DOMContentLoaded', () => {
    const panels = document.querySelectorAll(
        '#login-panel, #internos-panel, #personal-panel, #externos-panel'
    );
    
    panels.forEach(panel => {
        const inputs = panel.querySelectorAll('input[type="text"]');
        
        inputs.forEach(input => {
            const identifier = (input.id + input.placeholder + (input.name || '')).toLowerCase();
            
            // 1. Identificador de acceso: correo electrónico o expediente; nunca nombres.
            if (panel.id === 'login-panel') {
                input.addEventListener('input', (e) => {
                    // No eliminar caracteres válidos de correos; el servidor valida el identificador.
                    e.target.value = e.target.value.replace(/\s/g, '');
                });
            }

            // 2. Validación para campos de nombres o apellidos (Registros)
            else if (identifier.includes('nombre') || identifier.includes('apellido') || identifier.includes('pat') || identifier.includes('mat')) {
                input.addEventListener('input', (e) => {
                    let value = e.target.value;
                    value = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, ''); // Solo letras, acentos, ñ y espacios
                    value = value.replace(/\s+/g, ' '); // Evitar espacios múltiples
                    e.target.value = value;
                });

                input.addEventListener('blur', (e) => {
                    let value = e.target.value.trim();
                    value = value.toLowerCase().replace(/(^|\s)\S/g, l => l.toUpperCase());
                    e.target.value = value;
                });
            }
            
            // 3. Expediente y número de empleado solo admiten dígitos.
            else if (
                identifier.includes('expediente')
                || identifier.includes('numero-empleado')
            ) {
                input.addEventListener('input', (e) => {
                    e.target.value = e.target.value.replace(/[^0-9]/g, '');
                });
            }
        });
    });
});