
// chat.js  —  Lógica completa del chat en el navegador


const socket = io();

// ── Referencias al DOM ────────────────────────────────────────
const pantallaLogin   = document.getElementById('pantalla-login');
const pantallaChat    = document.getElementById('pantalla-chat');
const inputUsuario    = document.getElementById('input-usuario');
const btnEntrar       = document.getElementById('btn-entrar');
const listaSalas      = document.getElementById('lista-salas');
const contenedorMsgs  = document.getElementById('contenedor-mensajes');
const inputMensaje    = document.getElementById('input-mensaje');
const btnEnviar       = document.getElementById('btn-enviar');
const btnEmoji        = document.getElementById('btn-emoji');
const panelEmojis     = document.getElementById('panel-emojis');
const inputBusqueda   = document.getElementById('input-busqueda');
const inputArchivo    = document.getElementById('input-archivo');
const salaActualLabel = document.getElementById('sala-actual-label');
const usuarioLabel    = document.getElementById('usuario-label');
const notifFlotante   = document.getElementById('notificacion-flotante');

// ── Estado local ──────────────────────────────────────────────
let miUsuario   = '';
let salaActual  = '';
let historialLocal = [];   // todos los mensajes de la sala actual
let paginaScroll = 0;      // para scroll infinito
const MSGS_POR_PAGINA = 20;

// ── Emojis disponibles ────────────────────────────────────────
const EMOJIS = [
  '😀','😂','😍','🥺','😎','😭','🤔','😅','🙄','😤',
  '👍','👎','❤️','🔥','🎉','✅','🚀','💯','🎵','🌟',
  '😴','🤣','😇','🥳','😈','👻','🐱','🐶','🍕','☕'
];

// ══════════════════════════════════════════════════════════════
// 1. LOGIN
// ══════════════════════════════════════════════════════════════
function entrarAlChat() {
  const nombre = inputUsuario.value.trim();
  if (!nombre) { alert('Ingresa un nombre de usuario'); return; }
  if (nombre.length < 2) { alert('El nombre debe tener al menos 2 caracteres'); return; }

  miUsuario = nombre;
  usuarioLabel.textContent = `👤 ${miUsuario}`;
  pantallaLogin.classList.add('oculto');
  pantallaChat.classList.remove('oculto');

  // Pedir lista de salas al servidor
  socket.emit('pedir_salas');
}

btnEntrar.addEventListener('click', entrarAlChat);
inputUsuario.addEventListener('keydown', e => { if (e.key === 'Enter') entrarAlChat(); });

// ══════════════════════════════════════════════════════════════
// 2. SALAS
// ══════════════════════════════════════════════════════════════
socket.on('lista_salas', (salas) => {
  listaSalas.innerHTML = '';
  salas.forEach(sala => {
    const li = document.createElement('li');
    li.textContent = sala;
    li.classList.add('sala-item');
    li.addEventListener('click', () => unirseASala(sala));
    listaSalas.appendChild(li);
  });
  // Entrar automáticamente a la primera sala
  unirseASala(salas[0]);
});

function unirseASala(sala) {
  if (sala === salaActual) return;
  salaActual = sala;
  salaActualLabel.textContent = `Sala: ${sala}`;
  historialLocal = [];
  paginaScroll = 0;
  contenedorMsgs.innerHTML = '';

  // Resaltar sala activa
  document.querySelectorAll('.sala-item').forEach(li => {
    li.classList.toggle('activa', li.textContent === sala);
  });

  socket.emit('unirse_sala', { usuario: miUsuario, sala });
}

// ══════════════════════════════════════════════════════════════
// 3. RECIBIR HISTORIAL (cuando entras a una sala)
// ══════════════════════════════════════════════════════════════
socket.on('historial', (mensajes) => {
  historialLocal = mensajes;
  paginaScroll = 0;
  contenedorMsgs.innerHTML = '';
  renderizarPagina();
  scrollAbajo();
});

// ══════════════════════════════════════════════════════════════
// 4. RECIBIR MENSAJES EN TIEMPO REAL
// ══════════════════════════════════════════════════════════════
socket.on('mensaje', (msg) => {
  historialLocal.push(msg);
  mostrarMensaje(msg, true); // true = nuevo mensaje, hacer scroll
});

// ══════════════════════════════════════════════════════════════
// 5. RENDERIZAR MENSAJES
// ══════════════════════════════════════════════════════════════
function renderizarPagina() {
  // Calcula qué mensajes mostrar según la página de scroll
  const total = historialLocal.length;
  const inicio = Math.max(0, total - MSGS_POR_PAGINA * (paginaScroll + 1));
  const fin    = total - MSGS_POR_PAGINA * paginaScroll;
  const mensajesAPintar = historialLocal.slice(inicio, fin);

  // Insertar al inicio del contenedor (mensajes más viejos arriba)
  const fragment = document.createDocumentFragment();
  mensajesAPintar.forEach(m => {
    const el = crearElementoMensaje(m);
    fragment.prepend ? fragment.appendChild(el) : fragment.insertBefore(el, fragment.firstChild);
  });

  // Si hay scroll hacia arriba guardamos posición para no saltar
  const scrollAntes = contenedorMsgs.scrollHeight - contenedorMsgs.scrollTop;
  contenedorMsgs.insertBefore(fragment, contenedorMsgs.firstChild);
  if (paginaScroll > 0) {
    contenedorMsgs.scrollTop = contenedorMsgs.scrollHeight - scrollAntes;
  }
}

function crearElementoMensaje(msg) {
  const div = document.createElement('div');

  if (msg.tipo === 'sistema') {
    div.className = 'msg-sistema';
    div.textContent = `${msg.hora}  ${msg.texto}`;
    return div;
  }

  const esMio = msg.usuario === miUsuario;
  div.className = `msg-burbuja ${esMio ? 'mio' : 'otro'}`;

  if (msg.tipo === 'texto') {
    div.innerHTML = `
      <span class="msg-usuario">${msg.usuario}</span>
      <span class="msg-texto">${escaparHTML(msg.texto)}</span>
      <span class="msg-hora">${msg.hora}</span>
    `;
  } else if (msg.tipo === 'archivo') {
    let contenido = '';
    if (msg.mimeType && msg.mimeType.startsWith('image/')) {
      contenido = `<img src="data:${msg.mimeType};base64,${msg.datos}" alt="${msg.nombre}" class="msg-imagen" />`;
    } else {
      contenido = `<a href="data:${msg.mimeType};base64,${msg.datos}" download="${msg.nombre}" class="msg-link">📎 ${msg.nombre}</a>`;
    }
    div.innerHTML = `
      <span class="msg-usuario">${msg.usuario}</span>
      ${contenido}
      <span class="msg-hora">${msg.hora}</span>
    `;
  }

  return div;
}

function mostrarMensaje(msg, hacerScroll) {
  const el = crearElementoMensaje(msg);
  contenedorMsgs.appendChild(el);
  if (hacerScroll) scrollAbajo();
}

function scrollAbajo() {
  contenedorMsgs.scrollTop = contenedorMsgs.scrollHeight;
}

function escaparHTML(texto) {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ══════════════════════════════════════════════════════════════
// 6. SCROLL INFINITO (cargar mensajes anteriores al subir)
// ══════════════════════════════════════════════════════════════
contenedorMsgs.addEventListener('scroll', () => {
  if (contenedorMsgs.scrollTop === 0) {
    const hayMas = historialLocal.length > MSGS_POR_PAGINA * (paginaScroll + 1);
    if (hayMas) {
      paginaScroll++;
      renderizarPagina();
    }
  }
});

// ══════════════════════════════════════════════════════════════
// 7. ENVIAR MENSAJE DE TEXTO
// ══════════════════════════════════════════════════════════════
function enviarMensaje() {
  const texto = inputMensaje.value.trim();
  if (!texto || !salaActual) return;
  socket.emit('enviar_mensaje', { sala: salaActual, texto });
  inputMensaje.value = '';
  panelEmojis.classList.add('oculto');
}

btnEnviar.addEventListener('click', enviarMensaje);
inputMensaje.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) enviarMensaje();
});

// ══════════════════════════════════════════════════════════════
// 8. EMOJIS
// ══════════════════════════════════════════════════════════════
// Construir el panel de emojis una sola vez
EMOJIS.forEach(emoji => {
  const span = document.createElement('span');
  span.textContent = emoji;
  span.className = 'emoji-btn';
  span.addEventListener('click', () => {
    inputMensaje.value += emoji;
    inputMensaje.focus();
  });
  panelEmojis.appendChild(span);
});

btnEmoji.addEventListener('click', () => {
  panelEmojis.classList.toggle('oculto');
});

// Cerrar emojis al hacer clic afuera
document.addEventListener('click', e => {
  if (!panelEmojis.contains(e.target) && e.target !== btnEmoji) {
    panelEmojis.classList.add('oculto');
  }
});

// ══════════════════════════════════════════════════════════════
// 9. COMPARTIR ARCHIVOS
// ══════════════════════════════════════════════════════════════
inputArchivo.addEventListener('change', () => {
  const archivo = inputArchivo.files[0];
  if (!archivo) return;

  // Límite de 2MB para no sobrecargar
  if (archivo.size > 2 * 1024 * 1024) {
    alert('El archivo no puede pesar más de 2MB');
    inputArchivo.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const base64 = e.target.result.split(',')[1]; // quitar "data:...;base64,"
    socket.emit('enviar_archivo', {
      sala: salaActual,
      nombre: archivo.name,
      datos: base64,
      mimeType: archivo.type
    });
    inputArchivo.value = '';
  };
  reader.readAsDataURL(archivo);
});

// ══════════════════════════════════════════════════════════════
// 10. NOTIFICACIONES VISUALES Y SONORAS
// ══════════════════════════════════════════════════════════════
socket.on('notificacion', ({ tipo, usuario }) => {
  if (usuario === miUsuario) return; // no notificarse a uno mismo

  const texto = tipo === 'unirse'
    ? `🟢 ${usuario} entró a la sala`
    : `🔴 ${usuario} salió de la sala`;

  mostrarNotificacionFlotante(texto);
  reproducirSonido();
});

function mostrarNotificacionFlotante(texto) {
  notifFlotante.textContent = texto;
  notifFlotante.classList.remove('oculto');
  notifFlotante.classList.add('visible');
  setTimeout(() => {
    notifFlotante.classList.remove('visible');
    notifFlotante.classList.add('oculto');
  }, 3000);
}

// Sonido simple generado sin archivos externos
function reproducirSonido() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 520;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch(e) { /* navegador sin soporte de audio */ }
}

// ══════════════════════════════════════════════════════════════
// 11. BÚSQUEDA EN HISTORIAL
// ══════════════════════════════════════════════════════════════
inputBusqueda.addEventListener('input', () => {
  const termino = inputBusqueda.value.trim().toLowerCase();
  contenedorMsgs.innerHTML = '';

  if (!termino) {
    renderizarPagina();
    scrollAbajo();
    return;
  }

  const resultados = historialLocal.filter(m =>
    m.texto && m.texto.toLowerCase().includes(termino)
  );

  if (resultados.length === 0) {
    contenedorMsgs.innerHTML = '<p class="sin-resultados">No se encontraron mensajes</p>';
    return;
  }

  resultados.forEach(m => mostrarMensaje(m, false));
});