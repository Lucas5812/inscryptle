# Inscryptle

[![CI](https://github.com/Lucas5812/inscryptle/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Lucas5812/inscryptle/actions/workflows/ci.yml)
[![CD](https://github.com/Lucas5812/inscryptle/actions/workflows/cd.yml/badge.svg?branch=main)](https://github.com/Lucas5812/inscryptle/actions/workflows/cd.yml)

O **Inscryptle** é um jogo diário de adivinhação inspirado em *Inscryption*, o jogo de cartas de Daniel Mullins. Todo dia existe uma **carta secreta**. O jogador chuta cartas, e a cada chute o site compara todos os atributos (poder, vida, custo, tribo, sigilos e traços) com a carta secreta e mostra, em cores, o que está certo, parcialmente certo ou errado.

O projeto foi desenvolvido como atividade da disciplina de Desenvolvimento de Sistemas Web II (ADS 2025.1) e roda em produção numa instância **AWS EC2**, com deploy automático pelo **GitHub Actions**.

## Sumário

- [Funcionalidades](#funcionalidades)
- [Como o jogo funciona](#como-o-jogo-funciona)
- [Arquitetura](#arquitetura)
- [Banco de dados](#banco-de-dados)
- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [API](#api)
- [Autenticação e segurança](#autenticação-e-segurança)
- [Estratégias de cache](#estratégias-de-cache)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como executar](#como-executar)
- [Testes](#testes)
- [CI/CD](#cicd)
- [Implantação na AWS](#implantação-na-aws)
- [Desenvolvedores](#desenvolvedores)

## Funcionalidades

**Jogo**
- Carta do dia sorteada automaticamente no primeiro acesso de cada dia (data em UTC), igual para todos os jogadores.
- Palpites com autocompletar: o jogador digita o nome e escolhe a carta na lista.
- Comparação atributo por atributo, com cores e setas (▲ a carta secreta tem valor maior, ▼ menor).
- **Dica do dia:** revela o valor de um atributo ainda não descoberto. O botão guarda o resultado no navegador até a virada do dia.
- Retrato da carta e ícones de tribos e sigilos na tabela, com balãozinho com o nome ao passar o mouse.

**Contas de usuário**
- Cadastro e login com validação de dados, senha criptografada e sessão por token.
- Quem joga sem conta pode jogar normalmente, só não tem histórico.

**Histórico**
- Cada palpite de quem está logado é gravado: uma partida por pessoa por dia, com as cartas tentadas em ordem.
- Ao recarregar a página (ou voltar mais tarde), a partida do dia é retomada do ponto em que parou.
- Página **Meu histórico** com total de partidas, acertos, média de tentativas e a lista das partidas.

**Infraestrutura**
- Microsserviços independentes em containers Docker, cada um com o seu próprio banco.
- Integração e entrega contínuas com GitHub Actions.
- Implantação em nuvem (AWS EC2) com Docker Compose.

## Como o jogo funciona

Cada palpite recebe, atributo por atributo, uma destas respostas:
O jogador **vence** quando o palpite é exatamente a carta do dia. A **dica** escolhe, ao acaso, um atributo que o jogador ainda não acertou em nenhum palpite e revela o valor dele na carta dos dias. Se todos os atributos já foram descobertos, o site avisa.

## Arquitetura

O navegador conversa apenas com o gateway. O gateway entrega as páginas do site e repassa as chamadas de API para o serviço certo. Os serviços ficam numa rede interna do Docker, sem portas abertas para a internet, e cada um acessa somente o seu próprio banco no MySQL.

| Componente | Porta | Banco | Responsabilidade |
|---|---|---|---|
| **Gateway** (`gateway/`) | 3000 | - | Serve o site (`public/`), repassa as rotas aos serviços e leva o token de login junto. Expõe `/saude` para checagem. |
| **Cartas** (`services/cartas/`) | 3001 | `cartas` | Catálogo com 72 cartas, tribos, sigilos e características. |
| **Jogo** (`services/jogo/`) | 3002 | `jogo` | Regras do jogo: carta do dia, comparação dos palpites e dica. Consulta Cartas e avisa Usuários. |
| **Usuários** (`services/usuarios/`) | 3003 | `ocasos` | Cadastro, login (JWT), histórico de partidas e palpites. |
| **MySQL** | 3306 (só interna) | os três | Dados persistentes, num volume Docker. |

Os serviços não compartilham código nem tabelas. Eles conversam por HTTP, e as rotas internas `/partidas/*` do serviço de Usuários **não passam pelo gateway**.

## Banco de dados

São três bancos MySQL (`utf8mb4`), criados pelo arquivo [`data/schema.sql`](data/schema.sql), que também carrega as 72 cartas. Não existem chaves estrangeiras entre bancos diferentes: as ligações em tracejado abaixo são lógicas e quem as respeita é o código dos serviços.

| Banco | Tabelas | Observações |
|---|---|---|
| `cartas` | `cartas`, `tribos`, `sigilos`, `caracteristicas`, `carta_tribo`, `carta_sigilo`, `carta_caracteristica` | `costtype` aceita `sangue`, `ossos` ou `nenhum`. `power` é texto porque algumas cartas têm poder "Variável". |
| `jogo` | `desafiosdiarios` | A coluna `Date` é `UNIQUE`: só existe uma carta do dia por data. |
| `ocasos` | `usuarios`, `partidas`, `palpites` | `nome` e `email` são `UNIQUE`. Há `UNIQUE` em (`usuarioid`, `desafioid`) e em (`partidaid`, `cartaid`), então não existe partida nem palpite duplicado. |

## Tecnologias utilizadas

| Camada | Tecnologia | Para que serve |
|---|---|---|
| Front-end | **HTML5, CSS3 e JavaScript** (sem framework) | Páginas, estilo e lógica do jogo no navegador (`fetch`, `localStorage`, manipulação do DOM). |
| Back-end | **Node.js 22+** e **Express 5** | Os quatro servidores (gateway e três serviços) e o roteamento. |
| Banco de dados | **MySQL 8.0** (driver **mysql2**) | Persistência dos três bancos, com consultas parametrizadas e transações. |
| Autenticação | **bcryptjs** e **jsonwebtoken (JWT)** | Hash das senhas e tokens de sessão. |
| Testes | **node:test** (nativo do Node) | Testes automatizados da API. |
| Contêineres | **Docker** e **Docker Compose** | Uma única imagem (`node:22-alpine`) gera os quatro serviços, escolhidos por argumento de build. |
| Nuvem | **AWS EC2** | Servidor de produção. |
| CI/CD | **GitHub Actions** (`checkout@v6`, `setup-node@v6`), **SSH** e **rsync** | Testes automáticos e deploy automático. |
| Alternativa preparada | **AWS ECR e ECS (Fargate)** | Scripts e definições de tarefa em `deploy/`, para publicar por imagens. |

## API

Todas as rotas passam pelo gateway (`http://localhost:3000`).

| Método | Rota | Login | Descrição |
|---|---|---|---|
| GET | `/saude` | não | Verifica se o gateway está no ar. |
| GET | `/cartas` | não | Lista as cartas completas (com tribos, sigilos e traços). |
| GET | `/cartas/:id` | não | Devolve uma carta, ou `404`. |
| POST | `/palpite` | opcional | Corpo `{ "id": 12 }`. Devolve `acertou`, `carta`, `resultado` (comparação) e `historico`. Com token, grava no histórico. |
| GET | `/palpite/hoje` | opcional | Devolve os palpites já feitos hoje, para retomar a partida. |
| POST | `/dica` | opcional | Devolve `{ atributo, valor }` de um atributo ainda não descoberto. |
| POST | `/usuarios/cadastro` | não | Corpo `{ nome, email, senha }`. Cria a conta e devolve o token. |
| POST | `/usuarios/login` | não | Corpo `{ email, senha }`. Devolve o usuário e o token. |
| GET | `/usuarios/me` | sim | Devolve o usuário logado. |
| GET | `/usuarios/historico` | sim | Devolve estatísticas e a lista de partidas. |

Rotas internas (não expostas pelo gateway): `POST /partidas/palpite` e `GET /partidas/desafio/:id`, chamadas pelo serviço de Jogo.

O token é enviado no cabeçalho `Authorization: Bearer <token>`.

## Autenticação e segurança

- **Senhas** são guardadas só como hash **bcrypt** (custo 10). A senha original nunca é gravada nem devolvida.
- **Sessão** por **JWT** assinado com `JWT_SECRET`, válido por 1 dia (configurável em `JWT_EXPIRA`). O token leva o id e o tipo do usuário e fica no `localStorage` do navegador.
- **Validação do cadastro** em três camadas: o formulário (conforto), o servidor (`usuarioController.js`, a validação real) e o banco (`UNIQUE` e tamanhos). O servidor exige nome com 3 a 50 caracteres, email válido, senha com no mínimo 8 caracteres (e no máximo 72 bytes, o limite do bcrypt) e confere duplicidade.
- **Login** responde a mesma mensagem para "email inexistente" e "senha errada", e gasta um tempo parecido nos dois casos.
- **Tipos de usuário:** o cadastro pelo site sempre cria `Jogador`, mesmo que alguém envie `"tipo": "Admin"`. O tipo `Admin` só é definido direto no banco.
- **Isolamento:** só o gateway publica porta. Os serviços e o MySQL ficam na rede interna do Docker.
- **Segredos** ficam no `.env` (fora do Git e fora da imagem Docker). Os containers rodam com o usuário `node`, sem privilégios de administrador.

## Estratégias de cache

| Estratégia | Onde | O que faz |
|---|---|---|
| Cache de dependências no CI | `ci.yml` (`cache: npm`) | O GitHub guarda os pacotes do npm entre execuções e acelera o `npm ci`. |
| Cache de camadas do Docker | `Dockerfile` | O `package.json` é copiado e as dependências são instaladas **antes** do código, então só mudar o código não reinstala tudo no deploy. |
| Revalidação HTTP | Express (`ETag`) | O navegador pergunta se o arquivo mudou e recebe `304` quando não mudou. |
| Estado no navegador | `localStorage` | Guarda o token de login e a dica do dia (até a virada do dia em UTC). |

O cache de dados no servidor (por exemplo, a lista de cartas em memória ou `Cache-Control` nas respostas) está previsto em [Em desenvolvimento](#em-desenvolvimento).

## Estrutura do projeto

```
inscryptle/
├── gateway/server.js               # site estático + roteamento para os serviços
├── services/
│   ├── cartas/                     # catálogo de cartas (config, models, controller, routes)
│   ├── jogo/                       # carta do dia, comparação e dica (inclui clients/)
│   └── usuarios/                   # cadastro, login, histórico (inclui middleware/)
├── public/                         # páginas, scripts, estilos, fontes e imagens
│   ├── main.html                   # menu inicial
│   ├── index.html · script.js      # o jogo
│   ├── login.html · login.js       # cadastro e login
│   ├── historico.html · .js        # página "Meu histórico"
│   ├── auth.js · icones.js         # sessão no navegador · ícones e retratos
│   └── img/{cartas,sigilos,tribos}/
├── data/
│   ├── schema.sql                  # cria os 3 bancos e carrega as cartas
│   └── inscryption_ato1_ptbr.json  # dados originais das cartas
├── test/api-test.js                # testes automatizados da API
├── .github/workflows/              # ci.yml e cd.yml
├── deploy/                         # alternativa ECR/ECS (publicar.sh e task-*.json)
├── Dockerfile · docker-compose.yml
└── iniciar.js                      # sobe gateway e serviços juntos (sem Docker)
```

As imagens seguem uma regra de nomes: o nome da carta (ou sigilo, ou tribo) sem acentos, em minúsculas e com hífens. Por exemplo, "Rã-touro" vira `public/img/cartas/ra-touro.png` e "Toque da Morte" vira `public/img/sigilos/toque-da-morte.png`. Cartas com o mesmo nome levam o id no arquivo (`alce-20.png`).

## Como executar

### Com Docker (recomendado)

Requisitos: Docker e Docker Compose.

1. Clone o repositório:
   ```bash
   git clone https://github.com/Lucas5812/inscryptle.git
   cd inscryptle
   ```
2. Crie um arquivo `.env` na raiz com um segredo para os tokens (gere o valor com `openssl rand -hex 32` ou `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`):
   ```
   JWT_SECRET=cole-aqui-o-valor-gerado
   DB_PASSWORD=uma-senha-forte-so-com-letras-e-numeros
   ```
3. Suba tudo:
   ```bash
   docker compose up -d --build
   ```
4. Acesse **http://localhost:3000**.

O MySQL carrega o `schema.sql` só na **primeira** criação do volume. Para recriar do zero (apaga os dados): `docker compose down -v`.

### Sem Docker

Requisitos: **Node.js 22.13 ou mais novo** e **MySQL 8**.

1. Crie os bancos e carregue as cartas. Dentro do cliente `mysql`:
   ```sql
   source data/schema.sql
   ```
2. Crie o `.env` na raiz, com `DB_USER`, `DB_PASSWORD` e `JWT_SECRET`.
3. Instale e inicie:
   ```bash
   npm install
   npm start
   ```
4. Acesse **http://localhost:3000**.

O `npm start` executa o `iniciar.js`, que sobe o gateway e os três serviços de uma vez. Se um serviço cair, ele encerra os outros. Para subir um serviço isolado: `npm run start:gateway`, `start:cartas` ou `start:jogo`.

## Testes

```bash
npm test
```

Roda os testes automatizados da API (`node:test`). O teste sobe o gateway e os três serviços sozinho, então **o MySQL precisa estar ligado** com os bancos criados, o `.env` preenchido e as portas 3000 a 3003 livres (pare o `npm start` antes). Eles cobrem as páginas, a lista e a busca de cartas, os palpites, a carta do dia e as regras da dica.

## CI/CD
**CI** (`.github/workflows/ci.yml`): roda em todo push, em pull requests para a `main` e manualmente. Executa em **Node 22 e 24**: sobe um MySQL 8.0 temporário, instala as dependências, confere a sintaxe e o JSON, cria os bancos com o `schema.sql` e roda o `npm test`.

**CD** (`.github/workflows/cd.yml`): só roda depois que o CI da `main` termina com sucesso (ou manualmente). Baixa exatamente o commit que passou, envia o código para a EC2 com `rsync` (sem o `.env`, o `db/`, os testes e o `deploy/`), reconstrói os containers com `docker compose up -d --build` e confere o `/saude` por até 100 segundos. Se não responder, mostra os logs e marca o deploy como falho. Dois deploys nunca rodam ao mesmo tempo.

Configurações necessárias no GitHub (Settings → Secrets and variables → Actions):

| Nome | Tipo | Conteúdo |
|---|---|---|
| `EC2_HOST` | segredo | IP ou DNS da instância.|
| `EC2_USER` | segredo | Usuário SSH.|
| `EC2_SSH_KEY` | segredo | Conteúdo da chave privada `.pem`. |
| `APP_DIR` | variável (opcional) | Pasta do projeto na EC2.|

## Implantação na AWS

A produção roda numa instância **EC2** com Docker e Docker Compose.

1. **Instância:** EC2 com disco de pelo menos 20 GiB. Instale `docker`, o plugin `docker compose` e `git`, e crie a pasta do projeto.
2. **Security group:** SSH (22) para o acesso de administração e do CD, e HTTP (80) para o site. As portas 3000 a 3003 e 3306 **não** devem ser abertas.
3. **`.env` no servidor** (nunca no Git), com um `JWT_SECRET` novo e uma `DB_PASSWORD` forte. Defina a senha **antes** da primeira subida, porque o MySQL a grava no volume ao criá-lo.
4. **Porta 80:** o `docker-compose.yml` publica o gateway na porta 3000. Para servir o site na porta 80 da EC2, mapeie `"80:3000"` no serviço `gateway`.
5. **Deploy:** a cada push na `main` aprovado pelo CI, o CD atualiza o servidor. Para atualizar à mão: `git pull && docker compose up -d --build`.

## Desenvolvedores

- Lucas Leandro
- Ronaldo Cesar
- Yan (Um amigo nosso, o primeiro beta tester do site quando rodou em nuvem, não fez parte do projeto mas fica a menção honrosa) 
## Créditos

*Inscryption* e seus personagens e imagens são © Daniel Mullins Games. Este é um projeto acadêmico, sem fins lucrativos, feito por fãs.
