# Especificacao da demo publica

## Objetivo

Entregar uma versao demonstrativa do Barber Cloud que apresente os principais fluxos administrativos sem depender da infraestrutura, dos dados ou das regras comerciais da versao oficial.

## Escopo

- Login demonstrativo com credenciais ficticias e visiveis.
- Dashboard com indicadores calculados a partir dos dados locais.
- Gestao demonstrativa de agendamentos, clientes e servicos.
- Dados reiniciaveis e persistidos apenas no navegador.
- Interface responsiva para desktop e dispositivos moveis.
- Documentacao publica de instalacao e seguranca.

O painel interno da plataforma, cobrancas, assinaturas, backups comerciais, banco de dados e integracoes externas ficam fora do escopo.

## Arquitetura

A aplicacao e um frontend estatico organizado em tres camadas:

1. `mock-data.js` cria um conjunto de dados totalmente ficticio.
2. `store.js` controla autenticacao demonstrativa, persistencia local e operacoes de dados.
3. `app.js` renderiza a interface e conecta eventos da pessoa usuaria ao armazenamento.

O estado e salvo em `localStorage`; a sessao demonstrativa usa `sessionStorage`. Nenhuma requisicao de rede e necessaria para os fluxos do produto.

## Seguranca e privacidade

- Nenhum arquivo ou historico Git da origem e reutilizado.
- Nao existem chaves, URLs de banco, tokens ou credenciais reais.
- Contatos e identificadores usam valores reservados para demonstracao.
- Um script local verifica padroes comuns de segredos antes do commit.
- O repositorio Git e inicializado do zero depois da auditoria final.

## Validacao

- Validacao sintatica dos modulos JavaScript.
- Auditoria automatizada e busca textual por termos sensiveis.
- Teste no navegador dos fluxos de login, navegacao, cadastro e reinicializacao.
- Conferencia visual em viewport desktop e mobile.
