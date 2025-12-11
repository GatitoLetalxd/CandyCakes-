const { createApp } = Vue;

createApp({
    data() {
        return {
            mensajeNavidad: '',
            mensajesNavidad: [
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
            ],
            contadorCarrito: 0,
            swiper1: null,
            swiper2: null
        }
    },
    mounted() {
        this.inicializarMensajeNavidad();
        this.actualizarContadorCarrito();
        this.inicializarSwiper();
        this.observarCarrito();
    },
    methods: {
        inicializarMensajeNavidad() {
            const mensajeNavidadElement = document.getElementById('mensaje-navidad');
            if (mensajeNavidadElement) {
                this.mostrarMensajeAleatorio();
                setInterval(() => this.mostrarMensajeAleatorio(), 5000);
            }
        },
        mostrarMensajeAleatorio() {
            const indiceAleatorio = Math.floor(Math.random() * this.mensajesNavidad.length);
            this.mensajeNavidad = this.mensajesNavidad[indiceAleatorio];
            const mensajeNavidadElement = document.getElementById('mensaje-navidad');
            if (mensajeNavidadElement) {
                mensajeNavidadElement.textContent = this.mensajeNavidad;
            }
        },
        actualizarContadorCarrito() {
            const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
            this.contadorCarrito = carrito.reduce((sum, item) => sum + (item.cantidad || 1), 0);
            
            const badges = document.querySelectorAll('#contadorCarrito, #contadorCarritoMobile');
            badges.forEach(badge => {
                if (badge) {
                    badge.textContent = this.contadorCarrito;
                    badge.style.display = this.contadorCarrito > 0 ? 'inline-block' : 'none';
                }
            });
        },
        observarCarrito() {
            // Observar cambios en localStorage del carrito
            window.addEventListener('storage', () => {
                this.actualizarContadorCarrito();
            });
            
            // También observar cambios en la misma pestaña
            const originalSetItem = localStorage.setItem;
            const self = this;
            localStorage.setItem = function(key, value) {
                originalSetItem.apply(this, arguments);
                if (key === 'carrito') {
                    self.actualizarContadorCarrito();
                }
            };
            
            // Actualizar periódicamente
            setInterval(() => this.actualizarContadorCarrito(), 1000);
        },
        inicializarSwiper() {
            // Esperar a que Swiper esté disponible
            if (typeof Swiper !== 'undefined') {
                const images = [
                    '/images/shop/1.png',
                    '/images/shop/2.png',
                    '/images/shop/3.png'
                ];
                
                // Swiper 1 - Banner principal
                this.swiper1 = new Swiper(".mySwiper-1", {
                    loop: true,
                    autoplay: {
                        delay: 3000,
                        disableOnInteraction: false,
                    },
                    effect: 'fade',
                    fadeEffect: {
                        crossFade: true
                    },
                    on: {
                        slideChange: function () {
                            const activeIndex = this.realIndex;
                            const heroSection = document.getElementById('hero');
                            if (heroSection) {
                                heroSection.style.backgroundImage = `url(${images[activeIndex]})`;
                            }
                        }
                    }
                });
                
                // Swiper 2 - Carrusel de productos
                this.swiper2 = new Swiper(".mySwiper-2", {
                    loop: true,
                    autoplay: {
                        delay: 4000,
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
                        640: {
                            slidesPerView: 1,
                            spaceBetween: 20,
                        },
                        768: {
                            slidesPerView: 2,
                            spaceBetween: 30,
                        },
                        1024: {
                            slidesPerView: 3,
                            spaceBetween: 40,
                        },
                    }
                });
                
                // Establecer imagen inicial del hero
                const heroSection = document.getElementById('hero');
                if (heroSection) {
                    heroSection.style.backgroundImage = `url(${images[0]})`;
                    heroSection.style.backgroundSize = 'cover';
                    heroSection.style.backgroundPosition = 'center';
                    heroSection.style.backgroundRepeat = 'no-repeat';
                }
            } else {
                // Reintentar si Swiper no está cargado
                setTimeout(() => this.inicializarSwiper(), 100);
            }
        }
    }
}).mount('#app-principal');

