// script.js: Duotone Filter, Canvas Renderer, Download, and Share functionality

const CARD_WIDTH = 600; // ID Card lebih lebar
const CARD_HEIGHT = 800; // ID Card lebih tinggi
const PADDING = 40; // Padding lebih besar

// --- UI/UX for File Upload (Drag & Drop) --- (Same as previous)
document.addEventListener('DOMContentLoaded', () => {
    const dropArea = document.getElementById('drop-area');
    const fileInput = document.getElementById('photo-upload');
    const fileNameDisplay = document.getElementById('file-name');

    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
        dropArea.addEventListener(eventName, () => dropArea.classList.add('highlight'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
        dropArea.addEventListener(eventName, () => dropArea.classList.remove('highlight'), false);
    });

    dropArea.addEventListener('drop', handleDrop, false);

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        fileInput.files = files; 
        updateFileNameDisplay(files[0]);
    }

    fileInput.addEventListener('change', () => {
        updateFileNameDisplay(fileInput.files[0]);
    });

    function updateFileNameDisplay(file) {
        if (file) {
            fileNameDisplay.textContent = `Selected: ${file.name}`;
            fileNameDisplay.style.color = 'var(--color-primary)';
        } else {
            fileNameDisplay.textContent = 'No file selected';
            fileNameDisplay.style.color = '#888';
        }
    }
});


// Function 1: Apply Duotone Filter (Black & Yellow) - Same as previous
function applyDuotoneFilter(image, canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = 200; // Ukuran foto profil di kanvas lebih besar
    canvas.height = 200;
    
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    const color_low = [0, 0, 0];       
    const color_high = [255, 215, 0];  // Menggunakan warna kuning yang lebih kaya
    
    for (let i = 0; i < data.length; i += 4) {
        const avg = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
        const intensity = avg / 255; 

        data[i] = color_low[0] + (color_high[0] - color_low[0]) * intensity;       
        data[i + 1] = color_low[1] + (color_high[1] - color_low[1]) * intensity;   
        data[i + 2] = color_low[2] + (color_high[2] - color_low[2]) * intensity;   
    }

    ctx.putImageData(imageData, 0, 0);
}


// Function 2: Render the entire ID Card onto the main Canvas
function renderCardToCanvas(profileImage, userName) {
    const outputDiv = document.getElementById('id-card-output');
    outputDiv.innerHTML = `<canvas id="final-card-canvas"></canvas>`;

    const canvas = document.getElementById('final-card-canvas');
    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
    const ctx = canvas.getContext('2d');
    
    // --- Global Font and Style Setup ---
    ctx.textAlign = 'left'; // Default
    
    // --- 1. Background and Border ---
    ctx.fillStyle = '#000000'; 
    ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
    ctx.strokeStyle = '#FFD700'; 
    ctx.lineWidth = 8; // Border lebih tebal
    ctx.strokeRect(4, 4, CARD_WIDTH - 8, CARD_HEIGHT - 8); // Offset agar border terlihat jelas
    
    // --- 2. Header (ZAMA DATA VERIFICATION) ---
    const headerText = "ZAMA DATA VERIFICATION";
    const headerFontSize = 40; // Ukuran font lebih besar
    const headerY = PADDING + 40;

    // Efek terenkripsi/glitch pada judul
    ctx.font = `${headerFontSize}px 'Space Mono', monospace`; // Gunakan font yang sedikit berbeda
    ctx.textAlign = 'center';

    // Layer 1: Glitch effect (offset merah)
    ctx.fillStyle = '#FF4500'; // Merah-oranye
    ctx.fillText(headerText, CARD_WIDTH / 2 + 2, headerY - 2); 
    
    // Layer 2: Glow effect (kuning samar)
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#FFD700';
    ctx.fillText(headerText, CARD_WIDTH / 2, headerY); 
    
    // Reset shadow for subsequent drawings
    ctx.shadowBlur = 0; 

    // Header Separator Line
    ctx.strokeStyle = '#FFD700'; 
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PADDING, PADDING + 60);
    ctx.lineTo(CARD_WIDTH - PADDING, PADDING + 60);
    ctx.stroke();

    // --- 3. Profile Photo (Duotone) ---
    const imgSize = 200; // Ukuran gambar lebih besar
    const imgX = PADDING;
    const imgY = PADDING + 100; // Posisi gambar lebih ke bawah

    const tempCanvas = document.createElement('canvas');
    applyDuotoneFilter(profileImage, tempCanvas); 
    
    ctx.drawImage(tempCanvas, imgX, imgY, imgSize, imgSize);
    ctx.strokeStyle = '#FFD700'; 
    ctx.lineWidth = 3; // Border gambar lebih tebal
    ctx.strokeRect(imgX, imgY, imgSize, imgSize);
    
    // --- 4. Data Text (Detail di Kanan Gambar) ---
    const dataX = imgX + imgSize + 30; // Mulai di kanan gambar
    let dataY = imgY + 20; // Sejajar dengan bagian atas gambar
    const lineHeight = 30; // Jarak antar baris lebih kecil untuk menampung lebih banyak info
    
    ctx.textAlign = 'left';
    ctx.font = '16px monospace'; // Font sedikit lebih kecil untuk detail

    // Dynamic Data
    const tokenID = Math.random().toString(36).substring(2, 10).toUpperCase();
    const securityCode = Math.floor(1000 + Math.random() * 9000);

    const data = [
        ["ACCESS LEVEL:", "SEASON 3"],
        ["USER NAME:", userName],
        ["LOCAL TOKEN ID:", `#${tokenID}`],
        ["SECURITY CODE:", securityCode],
        ["DATE GENERATED:", new Date().toLocaleDateString('en-US')]
    ];
    
    data.forEach(([label, value]) => {
        ctx.fillStyle = '#F0F0F0'; 
        ctx.fillText(label, dataX, dataY);
        
        ctx.fillStyle = '#FFD700'; 
        ctx.fillText(value, dataX, dataY + 15); // Offset untuk nilai
        
        dataY += lineHeight * 2; // Pindah ke baris berikutnya
    });

    // --- 5. FHE Description (Bawah ID Card) ---
    const fheDescY = CARD_HEIGHT - PADDING - 120; // Posisi deskripsi FHE
    ctx.font = '14px monospace';
    ctx.fillStyle = '#AAAAAA'; // Warna abu-abu yang sedikit lebih terang
    ctx.textAlign = 'center';
    
    const fheText1 = "ZAMA FHE: Enabling fully encrypted computation.";
    const fheText2 = "Data privacy guaranteed, even during processing.";
    const fheText3 = "Revolutionizing on-chain confidentiality.";

    ctx.fillText(fheText1, CARD_WIDTH / 2, fheDescY);
    ctx.fillText(fheText2, CARD_WIDTH / 2, fheDescY + 20);
    ctx.fillText(fheText3, CARD_WIDTH / 2, fheDescY + 40);

    // --- 6. Encrypted Hash (Paling Bawah) ---
    ctx.font = '12px monospace'; // Font sedikit lebih kecil
    ctx.fillStyle = '#444444'; 
    ctx.textAlign = 'center';
    ctx.fillText("[ENCRYPTED HASH] 78A4B9F0E1D2C3A4B5C6D7E8F9A0B1C2", CARD_WIDTH / 2, CARD_HEIGHT - PADDING);
}


// Function 3: Main Trigger Function (Same as previous)
function generateIDCard() {
    const fileInput = document.getElementById('photo-upload');
    const userName = document.getElementById('user-name').value;
    const actionButtons = document.getElementById('action-buttons');

    if (!userName || !fileInput.files.length) {
        alert("ACCESS DENIED: Please upload a photo and enter a verification name.");
        actionButtons.style.display = 'none';
        return;
    }

    const file = fileInput.files[0];
    const reader = new FileReader();

    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            renderCardToCanvas(img, userName.toUpperCase()); 
            actionButtons.style.display = 'flex'; 
        };
        img.src = event.target.result;
    };

    reader.readAsDataURL(file);
}

// Function 4: Download PNG Image (Same as previous)
function downloadIDCard() {
    const canvas = document.getElementById('final-card-canvas');
    if (!canvas) {
        alert("ERROR: ID Card not found.");
        return;
    }

    const image = canvas.toDataURL("image/png");
    const link = document.createElement('a');
    link.download = 'Zama_ID_Verification_' + document.getElementById('user-name').value.replace(/\s/g, '_') + '.png';
    link.href = image;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Function 5: Share to X/Twitter (Same as previous)
function shareToTwitter() {
    const userName = document.getElementById('user-name').value;
    const text = encodeURIComponent(
        `[ACCESS GRANTED] I've generated my Project Zama ID Card! #ZamaCreatorProgram @Zama_Fhe @BabyN91362`
    );
    const url = encodeURIComponent(window.location.href); 
    
    const twitterUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
    
    window.open(twitterUrl, '_blank', 'width=600,height=400');
}