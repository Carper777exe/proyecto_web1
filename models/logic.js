// ──────────────────────────────────────────────
//  RAWW MINDS — app.js
//  Funciones separadas y simplificadas
// ──────────────────────────────────────────────

let descuentoCupon = 0;

// ── 1. REGISTRO DE USUARIO ────────────────────
function registrarUsuario() {
    const campos = ["nombre", "email", "fechaNacimiento", "ciudad", "telefono"];
    const valores = {};

    // Validar que todos los campos estén llenos
    for (const campo of campos) {
        const valor = document.getElementById(campo).value.trim();
        if (!valor) {
            mostrarMensaje("Por favor, rellene todos los campos antes de ingresar.");
            return;
        }
        valores[campo] = valor;
    }

    // Calcular edad
    const hoy = new Date();
    const nacimiento = new Date(valores.fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const cumpleEsteAno =
        hoy.getMonth() > nacimiento.getMonth() ||
        (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() >= nacimiento.getDate());
    if (!cumpleEsteAno) edad--;

    valores.edad = edad;

    // Guardar edad para usarla en validarCupon
    try { localStorage.setItem("rawMindsEdad", String(edad)); } catch (e) {}

    // Enviar al servidor
    fetch("/guardar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(valores)
    })
    .then(res => res.json())
    .then(() => mostrarBienvenida(valores.nombre, valores.email, valores.edad, nacimiento.getMonth() + 1))
    .catch(() => mostrarBienvenida(valores.nombre, valores.email, valores.edad, nacimiento.getMonth() + 1)); // igual muestra el mensaje si falla el servidor
}

// ── 2. MOSTRAR BIENVENIDA (lógica separada del fetch) ──
function mostrarBienvenida(nombre, email, edad, mes) {
    try { localStorage.setItem("rawMindsNombre", nombre); } catch(e) {}
    try { localStorage.setItem("rawMindsEmail",  email);  } catch(e) {}
    try { localStorage.setItem("rawMindsEdad", String(edad)); } catch(e) {} // ya existía, no duplicar

    const descuento = Math.min(edad, 50);

    const estilos = [
        { nombre: "STREET POLAR",     recomendacion: "Hoodie Oversized"        }, // ene–mar
        { nombre: "PRIMAVERA MINIMAL", recomendacion: "Hoodie Beige Oversized"  }, // abr–jun
        { nombre: "SUMMER RAW",        recomendacion: "Camiseta Oversized"      }, // jul–sep
        { nombre: "INVIERNO URBANO",   recomendacion: "Hoodie Larry"            }, // oct–dic
    ];

    const indice = Math.floor((mes - 1) / 3); // 0,1,2,3
    const { nombre: estilo, recomendacion } = estilos[indice];

    mostrarMensaje(
        `¡Bienvenido/a <b>${nombre}</b>!` +
        `<br><br>Tienes un <b>${descuento}% de descuento</b> por tu primer ingreso, ¡aprovéchalo!` +
        `<br><br><b>Tu estilo recomendado:</b> ${estilo}` +
        `<br><br><b>Te recomendamos:</b> ${recomendacion}`,
        () => { window.location.href = "index.html"; } // al cerrar → redirige
    );
}

// ── 3. VALIDAR CUPÓN ─────────────────────────
// Lee cupones.json directamente y busca el código ingresado
function validarCupon() {
    const codigo = document.getElementById("codigoCupon").value.trim().toUpperCase();

    if (!codigo) {
        mostrarMensaje("Por favor, ingresa un código de cupón.");
        return;
    }

   fetch("/persistence/cupones.json")
        .then(res => {
            if (!res.ok) throw new Error("No se pudo cargar cupones.json");
            return res.json();
        })
        .then(cupones => {
            // cupones.json debe ser un array: [{ "codigo": "RAWW10", "descuento": 10 }, ...]
            const cupon = cupones.find(c => c.codigo.toUpperCase() === codigo);

            if (!cupon) {
                mostrarMensaje("Cupón inválido. Intenta con otro código.");
                return;
            }

            descuentoCupon = cupon.descuento;

            // Leer edad guardada
            let edad = 0;
            try { edad = parseInt(localStorage.getItem("rawMindsEdad")) || 0; } catch (e) {}

            const descuentoEdad  = Math.min(edad, 50);
            const descuentoTotal = descuentoEdad + descuentoCupon;

            mostrarMensaje(
                `<b>Descuento por edad:</b> ${descuentoEdad}%` +
                `<br><br><b>Cupón:</b> ${descuentoCupon}%` +
                `<br><br><b>Descuento total:</b> ${descuentoTotal}%`
            );
        })
        .catch(err => {
            console.error("Error al leer cupones.json:", err);
            mostrarMensaje("Error al cargar los cupones. Intenta de nuevo.");
        });
}

// ── 4. MODAL GENÉRICO ─────────────────────────
// onCerrar: función opcional que se ejecuta al cerrar el modal
function mostrarMensaje(texto, onCerrar) {
    // Eliminar modal previo si existe
    document.getElementById("mensajePersonalizado")?.remove();

    // Fondo oscuro
    const fondo = document.createElement("div");
    fondo.id = "mensajePersonalizado";
    fondo.style.cssText = [
        "display:flex", "position:fixed", "inset:0",
        "background:rgba(0,0,0,0.9)", "z-index:99999",
        "align-items:center", "justify-content:center"
    ].join(" !important;") + " !important;";

    // Tarjeta
    const tarjeta = document.createElement("div");
    tarjeta.style.cssText = [
        "background:#0d0d0d", "color:#FAFAFA",
        "padding:40px 30px", "border:2px solid #fff",
        "border-radius:4px", "width:90%", "max-width:480px",
        "text-align:center", "font-family:'massacre',sans-serif",
        "box-shadow:0 0 35px rgba(255,255,255,0.15)", "position:relative"
    ].join(" !important;") + " !important;";

    // Botón cerrar ×
    const btnX = document.createElement("span");
    btnX.innerHTML = "&times;";
    btnX.style.cssText = [
        "position:absolute", "top:10px", "right:20px",
        "cursor:pointer", "font-size:28px",
        "color:#fff", "font-family:sans-serif"
    ].join(" !important;") + " !important;";

    btnX.onclick = () => {
        fondo.remove();
        if (typeof onCerrar === "function") onCerrar();
    };

    // Texto
    const p = document.createElement("p");
    p.innerHTML = texto;
    p.style.cssText = [
        "font-size:16px", "line-height:1.8",
        "letter-spacing:1px", "margin:0 0 10px",
        "color:#FAFAFA"
    ].join(" !important;") + " !important;";

    tarjeta.appendChild(btnX);
    tarjeta.appendChild(p);
    fondo.appendChild(tarjeta);
    document.body.appendChild(fondo);
}