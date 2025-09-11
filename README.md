# Teste NSTECH Backend

VEJAM O VÍDEO DE INSTALAÇÃO E COMENTÁRIOS: [link aqui](https://youtu.be/ehIBeOFd2Yk)

Esse projeto foi criado para ser consumido junto ao [frontend](https://github.com/mariquegonn-dev/nstech-teste-frontend), por favor, utilize as duas aplicações para melhor experiência.

Nessa aplicação será possível criar agendamentos, listá-los, alterar seu status e apagar agendamentos antigos.

Essa API foi criada utilizando typescript, node.js e express. O banco da dados utilizado foi o postgress com docker.

# 🏷️ Etiquetas

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)

# ✍🏻 Como instalar

1. Clone o projeto

```bash
  git clone https://github.com/mariquegonn-dev/nstech-teste-backend
```

2. Instale os pacotes

```bash
  npm i
```

3. Crie uma .env com os dados a seguir

```bash
  DATABASE_URL="postgresql://postgres:postgres@localhost:5445/myapp?schema=public"
```

4. Crie o container no docker

```bash
  docker-compose up -d
```

#### [como instalar o docker](https://youtu.be/NKpmxGM6Pcw) || [link para baixar](https://docs.docker.com/desktop/setup/install/windows-install/)

Antes de iniciar o projeto, execute este comando e aperte Y para confirmar

```bash
  npx prisma migrate reset
```

Execute o projeto:

```bash
  npm start
```

Para iniciar os testes

```bash
  npm test
```

# 🎢 Documentação da API

## ⭕ Rota /agendamentos

#### 1. Retorna todos os agendamentos

```http
  GET /agendamentos
```

| Parâmetro        | Tipo     |
| :--------------- | :------- |
| `id`             | `string` |
| `status`         | `string` |
| `dataHora`       | `Date`   |
| `numeroContrato` | `string` |
| `motoristaNome`  | `string` |
| `motoristaCpf`   | `string` |
| `placaCaminhao`  | `string` |

#### 2. Cria um novo agendamento

```http
  POST /agendamentos
```

| Parâmetro        | Tipo     | Descrição        |
| :--------------- | :------- | :--------------- |
| `dataHora`       | `Date`   | **Obrigatório**. |
| `numeroContrato` | `string` | **Obrigatório**. |
| `motoristaNome`  | `string` | **Obrigatório**. |
| `motoristaCpf`   | `string` | **Obrigatório**. |
| `placaCaminhao`  | `string` | **Obrigatório**. |

#### 3. Deleta todos agendamentos >= 3 dias

```http
  DELETE /agendamentos/antigos
```

#### 4. Muda o status de um agendamento

```http
  POST /agendamentos/status
```

| Parâmetro | Tipo     | Descrição        |
| :-------- | :------- | :--------------- |
| `id`      | `string` | **Obrigatório**. |
| `status`  | `string` | **Obrigatório**. |

# 👨🏻‍💻Autores e Agradecimentos

- [mariquegonn-dev](https://www.github.com/mariquegonn-dev)

Obrigado por ter chegado até aqui!

Esse projeto foi feito com carinho e atenção, mas acima disso, com valor. Espero que tenha gostado, e caso tenha interesse, olhe meus outros projetos, ou me mande uma mensagem no [linkedin](https://www.linkedin.com/in/mariquegonn-dev) ou [whatsapp](https://wa.me/7999199036?text=Ol%C3%A1+Henrique%21v).
