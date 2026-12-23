// Formulario de demostración: todo ocurre en el navegador y no se envía ningún dato.
const $ = id => document.getElementById(id);
const digitos = texto => texto.replace(/\D/g, '');

const CIUDADES = {
    'Argentina': ['Buenos Aires', 'Córdoba', 'Rosario'],
    'Brasil': ['Brasilia', 'Río de Janeiro', 'São Paulo'],
    'Colombia': ['Bogotá', 'Cali', 'Medellín'],
    'Estados Unidos': ['Miami', 'Nueva York', 'Washington D. C.'],
    'Honduras': ['San Pedro Sula', 'Tegucigalpa'],
    'México': ['Ciudad de México', 'Guadalajara', 'Monterrey'],
    'República Dominicana': ['La Vega', 'Santiago', 'Santo Domingo'],
    'Venezuela': ['Caracas', 'Maracaibo', 'Valencia']
};
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

// Listas
const hoy = new Date();
Object.keys(CIUDADES).forEach(pais => $('pais').add(new Option(pais)));
MESES.forEach((mes, i) => $('mes-expiracion').add(new Option(mes, i + 1)));
for (let i = 0; i < 10; i++) $('ano-expiracion').add(new Option(hoy.getFullYear() + i));

function cargarCiudades() {
    const ciudades = CIUDADES[$('pais').value] || [];
    $('ciudad').replaceChildren(new Option(ciudades.length ? 'Elige tu ciudad' : 'Elige primero el país', ''));
    ciudades.forEach(ciudad => $('ciudad').add(new Option(ciudad)));
    $('ciudad').disabled = !ciudades.length;
}

// Formato mientras se escribe
const formatos = {
    'monto': v => digitos(v) ? 'RD$ ' + Number(digitos(v).slice(0, 7)).toLocaleString('en-US') : '',
    'telefono': v => [digitos(v).slice(0, 3), digitos(v).slice(3, 6), digitos(v).slice(6, 10)].filter(Boolean).join(' '),
    'numero-tarjeta': v => (digitos(v).slice(0, 16).match(/.{1,4}/g) || []).join(' '),
    'cvv': v => digitos(v).slice(0, 4)
};

// Algoritmo de Luhn: detecta números de tarjeta mal escritos
function tarjetaValida(numero) {
    const n = digitos(numero);
    const suma = [...n].reverse().reduce((total, d, i) => {
        const valor = i % 2 ? d * 2 : Number(d);
        return total + (valor > 9 ? valor - 9 : valor);
    }, 0);
    return n.length === 16 && suma > 0 && suma % 10 === 0;
}

function tarjetaVencida() {
    const mes = Number($('mes-expiracion').value), ano = Number($('ano-expiracion').value);
    return mes && ano && new Date(ano, mes, 1) <= hoy;
}

// Cada regla devuelve el mensaje de error, o nada si el campo está bien
const reglas = {
    'monto': v => Number(digitos(v)) < 50 && 'El monto mínimo es RD$ 50.',
    'nombre': v => v.trim().length < 3 && 'Escribe tu nombre completo.',
    'email': v => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && 'Escribe un correo válido.',
    'telefono': v => digitos(v).length !== 10 && 'El teléfono debe tener 10 dígitos.',
    'pais': v => !v && 'Elige tu país.',
    'ciudad': v => !v && 'Elige tu ciudad.',
    'titular': v => v.trim().length < 3 && 'Escribe el nombre que aparece en la tarjeta.',
    'numero-tarjeta': v => !tarjetaValida(v) && 'Revisa el número de la tarjeta.',
    'mes-expiracion': v => !v ? 'Elige el mes.' : tarjetaVencida() && 'Está vencida.',
    'ano-expiracion': v => !v && 'Elige el año.',
    'cvv': v => v.length < 3 && '3 o 4 dígitos.'
};

function validar(id) {
    const campo = $(id), mensaje = reglas[id](campo.value);
    let aviso = campo.parentElement.querySelector('.error');
    if (!mensaje) {
        campo.removeAttribute('aria-invalid');
        campo.removeAttribute('aria-describedby');
        if (aviso) aviso.remove();
        return true;
    }
    if (!aviso) {
        aviso = document.createElement('span');
        aviso.className = 'error';
        aviso.id = 'error-' + id;
        campo.after(aviso);
    }
    aviso.textContent = mensaje;
    campo.setAttribute('aria-invalid', 'true');
    campo.setAttribute('aria-describedby', aviso.id);
    return false;
}

function marcarMonto() {
    document.querySelectorAll('[data-monto]').forEach(b => b.setAttribute('aria-pressed', b.dataset.monto === digitos($('monto').value)));
    const monto = $('monto').value;
    $('enviar').textContent = monto ? 'Donar ' + monto : 'Donar ahora';
}

function actualizar(id) {
    if (formatos[id]) $(id).value = formatos[id]($(id).value);
    if (id === 'pais') cargarCiudades();
    if (id === 'monto') marcarMonto();
    if ($(id).hasAttribute('aria-invalid')) validar(id);
    if (id === 'ano-expiracion' && $('mes-expiracion').value) validar('mes-expiracion');
    if (!document.querySelector('[aria-invalid]')) $('resumen').textContent = '';
}

Object.keys(reglas).forEach(id => {
    $(id).addEventListener('input', () => actualizar(id));
    $(id).addEventListener('change', () => validar(id));
});

document.querySelectorAll('[data-monto]').forEach(boton => boton.addEventListener('click', () => {
    $('monto').value = boton.dataset.monto;
    actualizar('monto');
}));

$('datosPrueba').addEventListener('click', () => {
    const datos = {
        'monto': '1000', 'nombre': 'María Pérez', 'email': 'maria@ejemplo.com', 'telefono': '8095550100',
        'pais': 'República Dominicana', 'ciudad': 'Santo Domingo', 'titular': 'MARIA PEREZ',
        'numero-tarjeta': '4242424242424242', 'mes-expiracion': '12', 'ano-expiracion': String(hoy.getFullYear() + 2), 'cvv': '123'
    };
    Object.entries(datos).forEach(([id, valor]) => { $(id).value = valor; actualizar(id); validar(id); });
    $('resumen').textContent = '';
});

$('donationForm').addEventListener('submit', evento => {
    evento.preventDefault();
    const malos = Object.keys(reglas).filter(id => !validar(id));
    if (malos.length) {
        $('resumen').textContent = malos.length === 1 ? 'Falta corregir 1 campo.' : `Falta corregir ${malos.length} campos.`;
        $(malos[0]).focus();
        return;
    }
    $('graciasNombre').textContent = $('nombre').value.trim().split(' ')[0];
    $('graciasMonto').textContent = $('monto').value;
    $('donationForm').reset();
    $('contenido').hidden = true;
    $('successMessage').hidden = false;
    $('successMessage').focus();
});
