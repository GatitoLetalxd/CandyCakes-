function openWhatsapp(sellerPhone, message) {
    const phone = sellerPhone.replace(/[^0-9+]/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}
