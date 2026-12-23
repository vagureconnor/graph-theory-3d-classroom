import QRCode from 'qrcode';
window.generateClassroomQR = (text) => QRCode.toDataURL(text,{scale:32,margin:4});
