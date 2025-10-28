const nomeInput = document.getElementById("nomeInput");
const chaveInput = document.getElementById("chaveInput");
const valorInput = document.getElementById("valorInput");
const nomeDisplay = document.getElementById("nome");
const chaveDisplay = document.getElementById("chave-pix");
const qrContainer = document.getElementById("qrcode");
const labelChavePix = document.getElementById("labelChavePix");
const pixLine = document.getElementById("pix-line");

/* ---------------------- DETECÇÃO E FORMATAÇÃO VISUAL ---------------------- */
function detectTipoChave(chave) {
  const clean = (chave || "").trim();
  const digits = clean.replace(/\D/g, "");

  // 1. Telefone (10 ou 11 dígitos numéricos)
  // Heurística: 11 dígitos E 3º dígito é '9', OU 10 dígitos.
  if ((digits.length === 10 || digits.length === 11) && !isNaN(digits)) {
    if (digits.length === 11 && digits.charAt(2) === '9') return "telefone";
    if (digits.length === 10) return "telefone";
  }

  // 2. CPF (11 dígitos numéricos e não detectado como telefone)
  if (digits.length === 11 && !isNaN(digits)) return "cpf";

  // 3. E-mail
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return "email";

  // 4. Aleatória (UUID-like)
  if (/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(clean)) return "aleatoria";
  
  return "";
}

function formatCPF(value) {
  const d = (value || "").replace(/\D/g, "").slice(0, 11);
  if (d.length !== 11) return value; // Só formata se tiver 11 dígitos completos
  return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function formatTelefone(value) {
  const d = (value || "").replace(/\D/g, "").slice(0, 11);
  
  if (d.length === 11) return d.replace(/(\d{2})(\d{1})(\d{4})(\d{4})/, "($1) $2$3-$4");
  if (d.length === 10) return d.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  
  return value; // Só formata se tiver 10 ou 11 dígitos completos
}

/* -------------- PREPARA CHAVE PARA O PIX (SOMENTE NO PAYLOAD) --------------- */
function limparChaveParaPix(chave, tipo) {
  if (!chave) return "";
  if (tipo === "cpf" || tipo === "telefone") {
    const digits = chave.replace(/\D/g, "");
    if (tipo === "telefone") {
      if (digits.startsWith("55")) return `+${digits}`;
      return `+55${digits}`;
    }
    return digits;
  }
  return chave.trim();
}

/* ---------------------- ATUALIZAÇÃO VISUAL E INPUT (AJUSTADO PARA BLUR) ---------------------- */
function atualizaChavePix(event) {
  const raw = chaveInput.value || "";
  const tipo = detectTipoChave(raw);
  let exibicao = raw;
  let tipoTexto = "";

  switch (tipo) {
    case "cpf":
      tipoTexto = "CPF";
      // Se for blur, formatar o input
      if (event && event.type === 'blur') {
          exibicao = formatCPF(raw);
          chaveInput.value = exibicao;
      }
      break;
    case "telefone":
      tipoTexto = "Telefone";
      // Se for blur, formatar o input
      if (event && event.type === 'blur') {
          exibicao = formatTelefone(raw);
          chaveInput.value = exibicao;
      }
      break;
    case "email":
      tipoTexto = "E-mail";
      break;
    case "aleatoria":
      tipoTexto = "Aleatória";
      break;
    default:
      // Se for blur e o tipo for desconhecido (ou ainda incompleto), garante que não há formatação no input
      if (event && event.type === 'blur') {
           chaveInput.value = raw.replace(/\D/g, ""); // Remove formatação se inválido
      }
      break;
  }
  
  // O display do Card sempre mostra a versão formatada (se estiver completa) ou a versão raw
  chaveDisplay.textContent = tipo === "cpf" ? formatCPF(raw) : 
                            tipo === "telefone" ? formatTelefone(raw) : 
                            (raw || " ");
  
  labelChavePix.textContent = tipoTexto ? `Chave Pix: (${tipoTexto})` : "Chave Pix:";
  pixLine.style.flexDirection = (tipo === "cpf" || tipo === "telefone") ? "row" : "column";
}

// O 'input' agora só atualiza o label e o display do Card
chaveInput.addEventListener("input", atualizaChavePix);
// O 'blur' aplica a formatação final no input
chaveInput.addEventListener("blur", atualizaChavePix); 
nomeInput.addEventListener("input", () => { nomeDisplay.textContent = nomeInput.value || " "; });

/* ---------------------- FUNÇÕES PARA EMV / CRC ---------------------- */
function emv(id, value) {
  const len = String(value.length).padStart(2, "0");
  return `${id}${len}${value}`;
}

function gerarCRC16(payload) {
  const polinomio = 0x1021;
  let resultado = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    resultado ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((resultado & 0x8000) !== 0) {
        resultado = ((resultado << 1) ^ polinomio) & 0xffff;
      } else {
        resultado = (resultado << 1) & 0xffff;
      }
    }
  }
  return resultado.toString(16).toUpperCase().padStart(4, "0");
}

/* ---------------------- GERAÇÃO DO PAYLOAD PIX (TXID FIXO) ---------------------- */
function montarPayloadBase(chave, nome, valor, cidade) {
  const gui = "br.gov.bcb.pix";
  const txid = "PIX"; 
  const merchantAccountInfo = emv("00", gui) + emv("01", chave);
  const valorStr = valor ? Number(valor).toFixed(2) : "";
  let payload = "";
  
  payload += emv("00", "01"); 
  payload += emv("01", valorStr ? "11" : "12"); 
  payload += emv("26", merchantAccountInfo);
  payload += emv("52", "0000"); 
  payload += emv("53", "986"); 
  if (valorStr) payload += emv("54", valorStr);
  payload += emv("58", "BR");
  payload += emv("59", (nome || "USUARIO PIX").substring(0, 25));
  payload += emv("60", (cidade || "BRASILIA").substring(0, 15));
  payload += emv("62", emv("05", txid)); 
  payload += "6304";
  
  const crc = gerarCRC16(payload);
  return payload + crc;
}

/* ---------------------- EVENTOS ---------------------- */
document.getElementById("gerarBtn").addEventListener("click", () => {
  const nome = nomeInput.value.trim() || "USUARIO PIX";
  const chaveDigitada = chaveInput.value.trim();
  const tipo = detectTipoChave(chaveDigitada);
  const chaveParaPix = limparChaveParaPix(chaveDigitada, tipo);
  const valor = valorInput.value.trim();
  const cidade = "BRASILIA"; 

  if (!chaveParaPix) {
    alert("Digite sua chave Pix!");
    return;
  }
  
  // Garante que o input esteja formatado antes de gerar o QR
  atualizaChavePix({type: 'blur'}); 

  const payload = montarPayloadBase(chaveParaPix, nome, valor, cidade);
  
  // Insere o QR no DOM
  qrContainer.innerHTML = "";
  try {
    new QRCode(qrContainer, {
      text: payload,
      width: 200,
      height: 200,
      correctLevel: QRCode.CorrectLevel.L
    });
  } catch (err) {
    console.error("Erro ao renderizar QR final:", err);
    alert("Não foi possível gerar o QR Code (conteúdo muito grande).");
    return;
  }
  
  console.log("Pix Copia e Cola:", payload);
});

// Botão de reset
document.getElementById("resetBtn").addEventListener("click", () => {
  nomeInput.value = "";
  chaveInput.value = "";
  valorInput.value = "";
  qrContainer.innerHTML = "";
  nomeDisplay.textContent = "Nome";
  chaveDisplay.textContent = " ";
  labelChavePix.textContent = "Chave Pix:";
  pixLine.style.flexDirection = "row";
});

// Botão de imprimir
document.getElementById("printBtn").addEventListener("click", () => {
    window.print();
});