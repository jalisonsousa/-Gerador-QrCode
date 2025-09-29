# 💸 Gerador de Cartão Pix com QR Code

Este é um gerador simples de cartões Pix com QR Code para impressão, desenvolvido em HTML, CSS e JavaScript puro.

Você pode:
- Inserir seu **nome** e **chave Pix** (CPF, telefone, e-mail ou chave aleatória).
- Fazer **upload de uma imagem do QR Code** (PNG ou JPG).
- Visualizar os dados em um **layout pronto para impressão**.
- **Imprimir** ou salvar como PDF.
- Alternar automaticamente entre **modo claro e escuro**, conforme o tema do sistema.

## 🖼️ Exemplo

![exemplo](https://i.imgur.com/A5gxkO8.png)

## 🔧 Como usar

1. Clone ou baixe este repositório.
2. Abra o arquivo `index.html` no navegador.
3. Preencha os campos:
   - Nome
   - Chave Pix (CPF, telefone, e-mail ou chave aleatória)
   - Upload do QR Code gerado pelo seu banco
4. Clique em `Imprimir` para gerar a versão em papel ou PDF.

## 🌗 Modo escuro automático

O site detecta o tema do sistema (Windows, macOS, Linux, Android, iOS) e aplica automaticamente um tema claro ou escuro com base na preferência do usuário.

## 📦 Tecnologias

- HTML5
- CSS3 (com `:root` e `prefers-color-scheme`)
- JavaScript puro (sem bibliotecas)

## 🖨️ Otimizado para impressão

- Os elementos de formulário e o rodapé são ocultados automaticamente ao imprimir.
- Layout responsivo para papel A4 e visualização em dispositivos móveis.

## 📁 Estrutura

```bash
📁 Gerador-QrCode/
├── index.html
├── ESTILO.css
├── script.js
└── README.md
