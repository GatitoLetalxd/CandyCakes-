document.addEventListener('DOMContentLoaded', async () => {
    const elementoMensaje = document.getElementById('frase-motivadora');
    if (!elementoMensaje) {
        return; // Esta página no muestra frase; evitar errores
    }

    const mostrarMensajeAleatorio = async () => {
        try {
            const response = await fetch('mensajes.json');
            if (!response.ok) {
                throw new Error('No se pudo cargar el archivo JSON.');
            }
            const data = await response.json();
            const mensajes = data.mensajes || [];
            if (mensajes.length > 0) {
                const indiceAleatorio = Math.floor(Math.random() * mensajes.length);
                elementoMensaje.textContent = mensajes[indiceAleatorio];
            }
        } catch (error) {
            console.error('Error:', error);
            elementoMensaje.textContent = '¡Visítanos y descubre nuestras deliciosas creaciones!';
        }
    };

    mostrarMensajeAleatorio();
    setInterval(mostrarMensajeAleatorio, 10000);    // Cambia el mensaje cada 10 segundos
});

// Mensajes aleatorios de Navidad para el banner
document.addEventListener('DOMContentLoaded', () => {
    const mensajeNavidad = document.getElementById('mensaje-navidad');
    if (!mensajeNavidad) {
        return;
    }

    const mensajesNavidad = [
        '🎄 ¡Feliz Navidad! Endulza estas fiestas con nuestros postres especiales 🎅',
        '🌟 Postres navideños artesanales para compartir en familia 🎁',
        '❄️ Deliciosos pasteles de Navidad, hechos con amor y dedicación 🎄',
        '🎅 Regala dulzura esta Navidad con nuestros productos artesanales 🎁',
        '✨ Postres especiales de temporada, perfectos para celebrar 🎄',
        '🎄 Sabores navideños que endulzarán tus celebraciones 🎅',
        '🌟 Haz tu pedido navideño y disfruta de postres únicos 🎁',
        '❄️ Celebra la Navidad con los mejores postres artesanales 🎄',
        '🎅 Postres navideños con ingredientes frescos y de calidad ✨',
        '🎄 Endulza tu mesa navideña con nuestras creaciones especiales 🎁'
    ];

    const mostrarMensajeNavidad = () => {
        const indiceAleatorio = Math.floor(Math.random() * mensajesNavidad.length);
        mensajeNavidad.textContent = mensajesNavidad[indiceAleatorio];
    };

    // Mostrar mensaje inicial
    mostrarMensajeNavidad();
    
    // Cambiar mensaje cada 5 segundos
    setInterval(mostrarMensajeNavidad, 5000);
});

// Define tu array de imágenes
const images = [
    '/images/shop/1.png',
    '/images/shop/2.png',
    '/images/shop/3.png'
];

// Inicializa Swiper
var swiper = new Swiper(".mySwiper-1", {
    loop: true,
    autoplay: {
        delay: 3000,
        disableOnInteraction: false,
    },
    // Añade este bloque de código
    effect: 'fade',
    fadeEffect: {
        crossFade: true
    },
    on: {
        // Evento que se dispara cuando un slide cambia
        slideChange: function () {
            // Obtenemos el índice del slide activo
            const activeIndex = this.realIndex;

            // Seleccionamos el contenedor de la sección 'hero'
            const heroSection = document.getElementById('hero');

            // Cambiamos el background-image del contenedor
            heroSection.style.backgroundImage = `url(${images[activeIndex]})`;
        }
    }
});



// También, para que la primera imagen aparezca al cargar la página
document.addEventListener('DOMContentLoaded', (event) => {
    const heroSection = document.getElementById('hero');
    heroSection.style.backgroundImage = `url(${images[0]})`;
    heroSection.style.backgroundSize = 'cover';
    heroSection.style.backgroundPosition = 'center';
    heroSection.style.backgroundRepeat = 'no-repeat';
});


// Inicializa el segundo Swiper para el carrusel de productos
var swiper2 = new Swiper(".mySwiper-2", {
    loop: true,
    autoplay: {
        delay: 4000, // Un poco más lento que el de fondo
        disableOnInteraction: false,
    },
    pagination: {
        el: ".mySwiper-2 .swiper-pagination",
        clickable: true,
    },
    navigation: {
        nextEl: ".mySwiper-2 .swiper-button-next",
        prevEl: ".mySwiper-2 .swiper-button-prev",
    },
    breakpoints: {
        // Cuando el ancho de la ventana sea >= 640px
        640: {
            slidesPerView: 1,
            spaceBetween: 20,
        },
        // Cuando el ancho de la ventana sea >= 768px
        768: {
            slidesPerView: 2,
            spaceBetween: 30,
        },
        // Cuando el ancho de la ventana sea >= 1024px
        1024: {
            slidesPerView: 3,
            spaceBetween: 40,
        },
    }
});