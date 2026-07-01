# Barber Cloud Demo

Sistema demonstrativo de gestão para barbearias, criado para apresentar organização de código, experiência de uso e fluxos administrativos em um projeto de portfólio.

> **Aviso importante**
>
> Este repositório contém uma versão demonstrativa do Barber Cloud, criada exclusivamente para fins de portfólio e avaliação técnica. Nenhum dado real de clientes, credenciais privadas ou regras comerciais sensíveis da versão oficial estão presentes neste projeto.

## Sobre a demo

A aplicação simula a rotina de uma barbearia em um frontend totalmente local. Todos os registros são fictícios, ficam armazenados em `localStorage` no navegador e podem ser restaurados ao estado inicial a qualquer momento.

Esta versão não utiliza banco de dados, serviços externos ou infraestrutura da aplicação comercial.

## Funcionalidades

- Login demonstrativo.
- Dashboard com agenda do dia, faturamento simulado e indicadores.
- Listagem e cadastro local de clientes fictícios.
- Listagem, cadastro e ativação de serviços.
- Criação, busca, filtragem e atualização de agendamentos.
- Persistência local com opção de restaurar os dados da demo.
- Layout responsivo para desktop e dispositivos móveis.

## Telas da demonstração

![Login da demo](docs/images/barber-cloud-login.png)

![Dashboard da demo](docs/images/barber-cloud-dashboard.png)

![Versão mobile](docs/images/barber-cloud-mobile.png)

## Tecnologias utilizadas

- HTML5 semântico.
- CSS moderno com design responsivo.
- JavaScript ES Modules.
- Web Storage API (`localStorage` e `sessionStorage`).
- Node.js apenas para o servidor estático local e verificações do projeto.

## Como rodar localmente

Requisitos: [Node.js 18 ou superior](https://nodejs.org/).

```bash
npm install
npm run dev
```

Depois, acesse `http://127.0.0.1:4173` no navegador.

O projeto não possui dependências externas de execução; o `npm install` prepara os metadados locais e mantém o fluxo familiar para quem estiver avaliando o repositório.

Para validar a sintaxe e executar a verificação local de segurança:

```bash
npm run check
```

## Acesso demonstrativo

- Login: `demo@barbercloud.local`
- Senha: `Demo@123`

Essas credenciais existem somente no frontend demonstrativo e não concedem acesso a nenhum sistema externo.

## Estrutura do projeto

```text
.
|-- assets/
|   |-- css/
|   |   `-- styles.css       # Identidade visual e responsividade
|   `-- js/
|       |-- app.js           # Interface e eventos
|       |-- mock-data.js     # Dados inteiramente fictícios
|       `-- store.js         # Estado e persistência local
|-- docs/
|   |-- images/             # Capturas relativas usadas neste README
|   `-- 2026-07-01-demo-publica-design.md
|-- scripts/
|   `-- security-check.mjs   # Auditoria local de padrões sensíveis
|-- index.html
|-- server.mjs
`-- package.json
```

## Privacidade e limites

- Nenhum dado exibido representa pessoas ou empresas reais.
- Não há conexão com ambiente de produção.
- Não há arquivo `.env`, credencial de produção, chave de API ou URL privada.
- Os dados podem ser apagados pelo proprio navegador ou pelo botao **Restaurar demo**.
- A autenticação é apenas uma simulação de interface, inadequada para uso real.

## Versão oficial

A versão oficial e comercial do Barber Cloud é privada. Este repositório contém somente uma implementação demonstrativa independente, reduzida e segura para avaliação técnica.
