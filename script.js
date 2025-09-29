
const nomeInput = document.getElementById("nomeInput");
const chaveInput = document.getElementById("chaveInput");
const imgInput = document.getElementById("imgInput");
const nomeDisplay = document.getElementById("nome");
const chaveDisplay = document.getElementById("chave-pix");
const qrImage = document.getElementById("qr-image");
const pixLine = document.getElementById("pix-line");

// Detecta tipo da chave Pix com base no valor limpo (sem espaços ou caracteres)
function detectTipoChave(chave) {
    const clean = chave.trim();
    const digitsOnly = clean.replace(/\D/g, "");

    // CPF: 11 dígitos e começa com 0,1,2 ou 3
    if (digitsOnly.length === 11 && ["0", "1", "2", "3"].includes(digitsOnly.charAt(0))) {
        return "cpf";
    }

    // Telefone: 11 dígitos e o terceiro número é 9 (celular)
    if (digitsOnly.length === 11 && digitsOnly.charAt(2) === "9") {
        return "telefone";
    }

    // Email
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
        return "email";
    }

    // Chave aleatória (UUID: 32 ou 36 caracteres com/sem hífens)
    const uuidRegex = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;
    if (uuidRegex.test(clean)) {
        return "aleatoria";
    }

    // Ainda digitando ou inválido
    return "";
}

// Formata CPF (000.000.000-00)
function formatCPF(value) {
    let digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length !== 11) return value;
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

// Formata telefone (XX) 9XXXX-XXXX
function formatTelefone(value) {
    let digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length !== 11) return value;
    return digits.replace(/(\d{2})(\d{1})(\d{4})(\d{4})/, "($1) $2$3-$4");
}

// Atualiza a exibição da chave Pix e layout da linha
function atualizaChavePix() {
    let chave = chaveInput.value || "";
    const tipo = detectTipoChave(chave);

    // Atualiza o label com o tipo de chave
    const labelChavePix = document.getElementById("labelChavePix");
    if (!chave.trim()) {
        labelChavePix.textContent = "Chave Pix:";
    } else {
        let tipoTexto = "";
        switch (tipo) {
            case "cpf":
                tipoTexto = "CPF";
                break;
            case "telefone":
                tipoTexto = "Telefone";
                break;
            case "email":
                tipoTexto = "E-mail";
                break;
            case "aleatoria":
                tipoTexto = "Aleatória";
                break;
        }
        labelChavePix.textContent = tipoTexto ? `Chave Pix: (${tipoTexto})` : "Chave Pix:";
    }

    // Formata chave para exibição se for CPF ou telefone
    if (tipo === "cpf") {
        chave = formatCPF(chave);
    } else if (tipo === "telefone") {
        chave = formatTelefone(chave);
    }

    // Exibe chave no cartão
    chaveDisplay.textContent = chave || " ";

    // Ajusta layout da linha da chave Pix
    if (tipo === "cpf" || tipo === "telefone") {
        pixLine.style.flexDirection = "row";
        pixLine.style.justifyContent = "space-between";
        pixLine.style.whiteSpace = "nowrap";
    } else {
        pixLine.style.flexDirection = "column";
        pixLine.style.justifyContent = "center";
        pixLine.style.whiteSpace = "normal";
    }

    // Atualiza valor formatado no input
    if (chaveInput.value !== chave) {
        chaveInput.value = chave;
    }
}

// Nome atualizado no cartão
nomeInput.addEventListener("input", () => {
    nomeDisplay.textContent = nomeInput.value || " ";
});

// Atualiza tipo da chave em tempo real
chaveInput.addEventListener("input", () => {
    atualizaChavePix();
});

// Exibe imagem do QR Code
imgInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    const qrAltText = document.getElementById("qr-alt-text");

    if (!file) {
        qrImage.src = "";
        qrImage.style.display = "none";
        qrAltText.style.display = "block";
        return;
    }

    const reader = new FileReader();
    reader.onload = function (event) {
        qrImage.src = event.target.result;
        qrImage.style.display = "block";
        qrAltText.style.display = "none";
    };
    reader.readAsDataURL(file);
});

// Botão de reset
const resetBtn = document.getElementById("resetBtn");
resetBtn.addEventListener("click", () => {
    nomeInput.value = "";
    chaveInput.value = "";
    imgInput.value = "";

    nomeDisplay.textContent = "Nome";
    chaveDisplay.textContent = " ";
    pixLine.style.flexDirection = "row";
    pixLine.style.justifyContent = "center";
    pixLine.style.whiteSpace = "nowrap";

    qrImage.src = "";
    qrImage.style.display = "none";
    document.getElementById("qr-alt-text").style.display = "block";

    document.getElementById("labelChavePix").textContent = "Chave Pix:";
});

// Botão de imprimir
const printBtn = document.getElementById("printBtn");
printBtn.addEventListener("click", () => {
    window.print();
});

// Inicializa ao carregar
atualizaChavePix();
