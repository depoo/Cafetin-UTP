/* ==========================================================================
   CAFETÍN UTP - LÓGICA INTERACTIVA EN JAVASCRIPT
   Cumple: Variables, Funciones, Eventos, DOM, Validación, Menú Responsive y Modal
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initResponsiveMenu();
    initScrollEffects();
    initLiveStatus();
    initMenuHighlight();
    initDishesFilterAndModal();
    initContactForm();
});

/* --------------------------------------------------------------------------
   1. COMPONENTE DINÁMICO: MENÚ RESPONSIVE (HAMBURGUESA)
   -------------------------------------------------------------------------- */
function initResponsiveMenu() {
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");

    if (!menuToggle || !navMenu) return;

    menuToggle.addEventListener("click", () => {
        const isActive = navMenu.classList.toggle("is-active");
        menuToggle.classList.toggle("is-active", isActive);
        menuToggle.setAttribute("aria-expanded", String(isActive));
    });

    // Cerrar menú al hacer clic en cualquier enlace
    navMenu.querySelectorAll(".nav-link").forEach((link) => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("is-active");
            menuToggle.classList.remove("is-active");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });

    // Cerrar menú al hacer clic fuera del header
    document.addEventListener("click", (e) => {
        if (!menuToggle.contains(e.target) && !navMenu.contains(e.target)) {
            navMenu.classList.remove("is-active");
            menuToggle.classList.remove("is-active");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}

/* --------------------------------------------------------------------------
   2. EVENTOS VISUALES: SCROLL HEADER + BOTÓN VOLVER ARRIBA
   -------------------------------------------------------------------------- */
function initScrollEffects() {
    const header = document.querySelector("header");

    // Crear botón "Volver arriba" dinámicamente en el DOM
    const backToTopBtn = document.createElement("button");
    backToTopBtn.id = "backToTopBtn";
    backToTopBtn.className = "back-to-top-btn";
    backToTopBtn.setAttribute("aria-label", "Volver arriba");
    backToTopBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    document.body.appendChild(backToTopBtn);

    backToTopBtn.onclick = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    window.addEventListener("scroll", () => {
        const scrollY = window.scrollY;
        if (header) {
            header.style.boxShadow = scrollY > 20
                ? "0 8px 20px rgba(15, 23, 42, 0.12)"
                : "var(--shadow-sm)";
        }
        backToTopBtn.classList.toggle("visible", scrollY > 300);
    });
}

/* --------------------------------------------------------------------------
   3. MANIPULACIÓN DEL DOM: ESTADO EN TIEMPO REAL (INDEX.HTML)
   -------------------------------------------------------------------------- */
function initLiveStatus() {
    const statusBadge = document.querySelector(".info-card .status-badge");
    if (!statusBadge) return;

    const now = new Date();
    const day = now.getDay(); // 0 = Domingo, 1-5 = Lun-Vie, 6 = Sábado
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let isOpen = false;
    if (day >= 1 && day <= 5) {
        isOpen = currentMinutes >= 480 && currentMinutes <= 1230; // 8:00 AM - 8:30 PM
    } else if (day === 6) {
        isOpen = currentMinutes >= 480 && currentMinutes <= 840;  // 8:00 AM - 2:00 PM
    }

    if (isOpen) {
        statusBadge.className = "status-badge status-open";
        statusBadge.innerHTML = '<i class="fa-solid fa-circle"></i> Abierto ahora';
    } else {
        statusBadge.className = "status-badge status-closed";
        statusBadge.innerHTML = '<i class="fa-solid fa-circle"></i> Cerrado en este momento';
    }
}

/* --------------------------------------------------------------------------
   4. MANIPULACIÓN DEL DOM: RESALTAR MENÚ DE HOY (MENU.HTML)
   -------------------------------------------------------------------------- */
function initMenuHighlight() {
    const tableRows = document.querySelectorAll(".menu-table tbody tr");
    const mobileCards = document.querySelectorAll(".mobile-menu-cards .day-card");
    if (tableRows.length === 0) return;

    const dayIndex = new Date().getDay() - 1; // 0 = Lunes ... 4 = Viernes
    if (dayIndex >= 0 && dayIndex <= 4) {
        if (tableRows[dayIndex]) {
            tableRows[dayIndex].classList.add("today-highlight");
            const dayCell = tableRows[dayIndex].querySelector(".day-cell");
            if (dayCell) {
                const badge = document.createElement("span");
                badge.className = "today-pill";
                badge.textContent = "HOY";
                dayCell.appendChild(badge);
            }
        }
        if (mobileCards[dayIndex]) {
            mobileCards[dayIndex].classList.add("today-card-highlight");
        }
    }
}

/* --------------------------------------------------------------------------
   5. FILTROS DINÁMICOS Y MODAL DE PEDIDO (PLATOS.HTML)
   -------------------------------------------------------------------------- */
function initDishesFilterAndModal() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const dishCards = document.querySelectorAll(".dish-card");
    const dishesGrid = document.getElementById("dishesGrid");

    if (filterButtons.length === 0 || dishCards.length === 0) return;

    // Insertar contador dinámico de platos visibles
    const counterEl = document.createElement("p");
    counterEl.className = "dishes-counter";
    counterEl.textContent = `Mostrando ${dishCards.length} platos disponibles`;
    dishesGrid.parentNode.insertBefore(counterEl, dishesGrid);

    // Filtrado por categoría (onclick)
    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            const filter = btn.getAttribute("data-filter");
            let visibleCount = 0;

            dishCards.forEach((card) => {
                const category = card.getAttribute("data-category");
                const shouldShow = filter === "all" || category === filter;

                if (shouldShow) {
                    card.style.display = "flex";
                    card.classList.remove("fade-in");
                    void card.offsetWidth; // Reinicia animación
                    card.classList.add("fade-in");
                    visibleCount++;
                } else {
                    card.style.display = "none";
                }
            });

            counterEl.textContent = `Mostrando ${visibleCount} ${visibleCount === 1 ? "plato disponible" : "platos disponibles"}`;
        });
    });

    // Modal interactivo al hacer clic en "Pedir Ahora"
    const orderButtons = document.querySelectorAll(".dish-order-btn");
    orderButtons.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const card = btn.closest(".dish-card");
            const title = card.querySelector(".dish-title").textContent.trim();
            const priceText = card.querySelector(".dish-price").textContent.trim();
            const desc = card.querySelector(".dish-desc").textContent.trim();
            const imgSrc = card.querySelector("img").getAttribute("src");
            const unitPrice = parseFloat(priceText.replace("S/", "").trim()) || 0;

            openOrderModal({ title, unitPrice, desc, imgSrc });
        });
    });
}

/* --------------------------------------------------------------------------
   6. COMPONENTE DINÁMICO: MODAL / VENTANA EMERGENTE REUTILIZABLE
   -------------------------------------------------------------------------- */
function openOrderModal({ title, unitPrice, desc, imgSrc }) {
    closeActiveModal();

    const overlay = document.createElement("div");
    overlay.className = "utp-modal-overlay";
    overlay.id = "utpModal";

    overlay.innerHTML = `
        <div class="utp-modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
            <button class="utp-modal-close" id="closeModalBtn" aria-label="Cerrar ventana">
                <i class="fa-solid fa-xmark"></i>
            </button>
            <div class="utp-modal-img">
                <img src="${imgSrc}" alt="${title}">
            </div>
            <div class="utp-modal-body">
                <span class="dish-category">Resumen de Pedido</span>
                <h3 id="modalTitle">${title}</h3>
                <p class="utp-modal-desc">${desc}</p>

                <div class="utp-modal-controls">
                    <label for="modalQty" class="form-label" style="margin:0;">Cantidad:</label>
                    <select id="modalQty" class="form-control utp-qty-select">
                        <option value="1">1 unidad</option>
                        <option value="2">2 unidades</option>
                        <option value="3">3 unidades</option>
                        <option value="4">4 unidades</option>
                        <option value="5">5 unidades</option>
                    </select>
                </div>

                <div class="utp-modal-total">
                    <span>Total estimado:</span>
                    <strong id="modalSubtotal">S/ ${unitPrice.toFixed(2)}</strong>
                </div>

                <div class="utp-modal-actions">
                    <button type="button" class="btn btn-outline btn-sm" id="cancelModalBtn">Seguir viendo</button>
                    <button type="button" class="btn btn-primary btn-sm" id="confirmOrderBtn">
                        <i class="fa-solid fa-paper-plane"></i> Ir a confirmar pedido
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    // Evento onchange para recalcular el subtotal dinámicamente
    const qtySelect = document.getElementById("modalQty");
    const subtotalEl = document.getElementById("modalSubtotal");

    qtySelect.onchange = () => {
        const qty = parseInt(qtySelect.value, 10);
        const total = (unitPrice * qty).toFixed(2);
        subtotalEl.textContent = `S/ ${total}`;
    };

    // Botón confirmar: redirige a contacto.html pasando el pedido por URL
    document.getElementById("confirmOrderBtn").onclick = () => {
        const qty = qtySelect.value;
        const total = (unitPrice * parseInt(qty, 10)).toFixed(2);
        const params = new URLSearchParams({
            plato: title,
            cantidad: qty,
            total: total
        });
        window.location.href = `contacto.html?${params.toString()}`;
    };

    // Eventos para cerrar el modal
    document.getElementById("closeModalBtn").onclick = closeActiveModal;
    document.getElementById("cancelModalBtn").onclick = closeActiveModal;
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeActiveModal();
    });
}

function openConfirmationModal(data) {
    closeActiveModal();

    const overlay = document.createElement("div");
    overlay.className = "utp-modal-overlay";
    overlay.id = "utpModal";

    overlay.innerHTML = `
        <div class="utp-modal utp-modal-confirm" role="dialog" aria-modal="true">
            <button class="utp-modal-close" id="closeModalBtn" aria-label="Cerrar ventana">
                <i class="fa-solid fa-xmark"></i>
            </button>
            <div class="utp-modal-body" style="text-align:center; padding: 2rem;">
                <div class="confirm-icon-circle">
                    <i class="fa-solid fa-check"></i>
                </div>
                <h3>¡Solicitud Registrada!</h3>
                <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 1.25rem;">
                    Gracias, <strong>${data.nombre}</strong>. Hemos recibido tu solicitud correctamente.
                </p>
                <div class="confirm-summary">
                    <div><strong>Código:</strong> ${data.codigo}</div>
                    <div><strong>Solicitud:</strong> ${data.tipoTexto}</div>
                    ${data.esPedido ? `<div><strong>Pago:</strong> ${data.pagoTexto}</div>` : ""}
                    <div><strong>Detalle:</strong> ${data.mensaje}</div>
                    ${data.esPedido ? `<div><strong>Hora de recojo:</strong> ${data.hora}</div>` : ""}
                </div>
                <button type="button" class="btn btn-primary" id="okModalBtn" style="width:100%; margin-top: 1.25rem;">
                    Entendido
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    document.getElementById("closeModalBtn").onclick = closeActiveModal;
    document.getElementById("okModalBtn").onclick = closeActiveModal;
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeActiveModal();
    });
}

function closeActiveModal() {
    const modal = document.getElementById("utpModal");
    if (modal) {
        modal.remove();
        document.body.style.overflow = "";
    }
}

// Cerrar modal con tecla Escape
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeActiveModal();
});

/* --------------------------------------------------------------------------
   7. FORMULARIO INTERACTIVO: VALIDACIÓN Y MENSAJES DE ERROR (CONTACTO.HTML)
   -------------------------------------------------------------------------- */
function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.setAttribute("novalidate", "true");

    const fields = {
        nombre: document.getElementById("nombre"),
        codigo: document.getElementById("codigo"),
        correo: document.getElementById("correo"),
        telefono: document.getElementById("telefono"),
        tipo: document.getElementById("tipo"),
        pago: document.getElementById("pago"),
        hora: document.getElementById("hora"),
        mensaje: document.getElementById("mensaje")
    };

    const solicitudRow = document.getElementById("solicitudRow");
    const pagoGroup = document.getElementById("pagoGroup");
    const horaGroup = document.getElementById("horaGroup");
    const horaHint = document.getElementById("horaHint");
    const toastAlert = document.getElementById("toastAlert");
    const mensajeLabel = document.querySelector('label[for="mensaje"]');
    const submitBtn = form.querySelector('button[type="submit"]');

    // Prellenar si viene desde el modal de platos.html
    const params = new URLSearchParams(window.location.search);
    if (params.has("plato")) {
        const plato = params.get("plato");
        const cantidad = params.get("cantidad") || "1";
        const total = params.get("total") || "";
        fields.tipo.value = "pedido-carta";
        fields.mensaje.value = `Deseo pedir: ${cantidad}x ${plato}${total ? ` (Total estimado: S/ ${total})` : ""}.`;
    }

    // Mostrar/ocultar hora y método de pago según tipo de solicitud (onchange)
    function updateFormByType() {
        const tipo = fields.tipo.value;
        const isNonOrder = tipo === "consulta" || tipo === "sugerencia";

        if (pagoGroup) pagoGroup.style.display = isNonOrder ? "none" : "block";
        if (fields.pago) fields.pago.disabled = isNonOrder;
        if (solicitudRow) solicitudRow.classList.toggle("single-col", isNonOrder);

        if (horaGroup && fields.hora) {
            if (isNonOrder) {
                horaGroup.style.display = "none";
                fields.hora.value = "";
                showFieldFeedback(fields.hora, "");
                fields.hora.classList.remove("is-valid", "is-invalid");
            } else if (tipo === "pedido-carta") {
                horaGroup.style.display = "block";
                fields.hora.min = "08:00";
                fields.hora.max = "20:30";
                if (horaHint) horaHint.textContent = "Platos a la carta disponibles de 8:00 AM a 8:30 PM.";
            } else {
                // reserva-menu o pedido-grupal
                horaGroup.style.display = "block";
                fields.hora.min = "12:00";
                fields.hora.max = "15:30";
                if (horaHint) horaHint.textContent = "Horario de almuerzos (Menú del Día): 12:00 PM a 3:30 PM.";
            }
        }

        // Adaptar etiquetas y botón según el contexto de la solicitud
        if (tipo === "consulta") {
            if (mensajeLabel) mensajeLabel.textContent = "Tu Consulta:";
            fields.mensaje.placeholder = "Escribe tu pregunta sobre platos, ingredientes, disponibilidad o precios...";
            if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Enviar Consulta';
        } else if (tipo === "sugerencia") {
            if (mensajeLabel) mensajeLabel.textContent = "Tu Sugerencia o Reclamo:";
            fields.mensaje.placeholder = "Cuéntanos tu experiencia, sugerencia o reclamo para poder ayudarte...";
            if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Enviar Sugerencia / Reclamo';
        } else {
            if (mensajeLabel) mensajeLabel.textContent = "Detalle de tu Pedido o Mensaje:";
            fields.mensaje.placeholder = "Especifica qué plato deseas (Ej: 1 Menú del día: Entrada Causa + Segundo Seco de Pollo con Chicha) o cualquier observación...";
            if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Confirmar y Enviar Solicitud';
        }
    }

    fields.tipo.onchange = updateFormByType;
    updateFormByType();

    // Nota dinámica según método de pago (onchange)
    const paymentHint = document.createElement("small");
    paymentHint.className = "dynamic-hint";
    fields.pago.parentNode.appendChild(paymentHint);

    function updatePaymentHint() {
        const hints = {
            yape: "Yape / Plin disponible al recoger en caja (sin comisión).",
            tarjeta: "Aceptamos Visa y Mastercard débito o crédito sin recargo.",
            efectivo: "Indica si necesitas vuelto en el detalle de tu pedido."
        };
        paymentHint.textContent = hints[fields.pago.value] || "";
    }
    fields.pago.onchange = updatePaymentHint;
    updatePaymentHint();

    // Reglas de validación
    function validateField(name) {
        const input = fields[name];
        const value = input.value.trim();
        let errorMsg = "";

        if (name === "nombre") {
            if (value.length < 3) errorMsg = "Ingresa tu nombre completo (mínimo 3 caracteres).";
        } else if (name === "codigo") {
            if (!/^([Uu]\d{8}|\d{8})$/.test(value)) errorMsg = "Ingresa un código UTP (Ej. U21204859) o DNI de 8 dígitos.";
        } else if (name === "correo") {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errorMsg = "Ingresa un correo electrónico válido.";
        } else if (name === "telefono") {
            if (!/^9\d{8}$/.test(value.replace(/\s+/g, ""))) errorMsg = "Ingresa un número móvil válido de 9 dígitos (inicia con 9).";
        } else if (name === "hora") {
            if (horaGroup && horaGroup.style.display !== "none") {
                if (!value) {
                    errorMsg = "Selecciona una hora estimada de recojo.";
                } else if (value < input.min || value > input.max) {
                    errorMsg = fields.tipo.value === "pedido-carta"
                        ? "Elige una hora entre las 8:00 AM y 8:30 PM."
                        : "El horario de almuerzos es de 12:00 PM a 3:30 PM.";
                }
            }
        } else if (name === "mensaje") {
            if (value.length < 10) errorMsg = "Detalla tu pedido o consulta (mínimo 10 caracteres).";
        }

        showFieldFeedback(input, errorMsg);
        return errorMsg === "";
    }

    function showFieldFeedback(input, errorMsg) {
        const group = input.closest(".form-group");
        let errorEl = group.querySelector(".input-error-msg");

        if (!errorEl) {
            errorEl = document.createElement("span");
            errorEl.className = "input-error-msg";
            group.appendChild(errorEl);
        }

        if (errorMsg) {
            input.classList.add("is-invalid");
            input.classList.remove("is-valid");
            errorEl.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${errorMsg}`;
            errorEl.style.display = "block";
        } else {
            input.classList.remove("is-invalid");
            input.classList.add("is-valid");
            errorEl.textContent = "";
            errorEl.style.display = "none";
        }
    }

    ["nombre", "codigo", "correo", "telefono", "hora", "mensaje"].forEach((name) => {
        fields[name].addEventListener("blur", () => validateField(name));
        fields[name].addEventListener("input", () => {
            if (fields[name].classList.contains("is-invalid")) {
                validateField(name);
            }
        });
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const fieldsToValidate = ["nombre", "codigo", "correo", "telefono", "hora", "mensaje"];
        const allValid = fieldsToValidate.map((name) => validateField(name)).every(Boolean);

        if (!allValid) {
            const firstError = form.querySelector(".is-invalid");
            if (firstError) firstError.focus();
            return;
        }

        const tipoActual = fields.tipo.value;
        const esPedido = tipoActual !== "consulta" && tipoActual !== "sugerencia";

        const summaryData = {
            nombre: fields.nombre.value.trim(),
            codigo: fields.codigo.value.trim().toUpperCase(),
            tipoTexto: fields.tipo.options[fields.tipo.selectedIndex].text,
            esPedido,
            pagoTexto: esPedido ? fields.pago.options[fields.pago.selectedIndex].text : "No aplica",
            hora: esPedido ? (fields.hora.value || "Por confirmar") : "No aplica",
            mensaje: fields.mensaje.value.trim()
        };

        if (toastAlert) toastAlert.style.display = "flex";
        openConfirmationModal(summaryData);

        form.reset();
        updateFormByType();
        updatePaymentHint();
        form.querySelectorAll(".form-control").forEach((el) => {
            el.classList.remove("is-valid", "is-invalid");
        });
    });
}