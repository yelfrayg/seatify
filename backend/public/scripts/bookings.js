
const TARGET_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=RDdQw4w9WgXcQ&start_radio=1';

document.addEventListener('DOMContentLoaded', () => {
    const ticketButtons = document.querySelectorAll('.show-ticket');
    const qrCodeElements = document.querySelectorAll('.qrcode-field');

    ticketButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const qrcodeWrapper = button.closest('.booking-card').querySelector('.qrcode-wrapper');
            qrcodeWrapper.classList.toggle('show');
        });
    });

    qrCodeElements.forEach((element) => {
        new QRCode(element, {
            text: TARGET_URL,
            width: 256,
            height: 256,
        });
    });
});