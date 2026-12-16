# Registro de Evidências — Laboratório gRPC

> **Instruções de preenchimento:** Substitua os blocos marcados com `[...]` pelas saídas reais do seu terminal, respostas JSON do Postman/curl ou prints de tela. Caso utilize imagens, salve-as em uma pasta `evidencias/` dentro do diretório da atividade e referencie-as com `![Descrição](./evidencias/nome-do-arquivo.png)`.

---

## Identificação

| Campo | Informação |
| :--- | :--- |
| **Nome do(a) Aluno(a)** | Thiago Manhães da Conceição |

---

## Etapa 1 — Porta de Entrada REST, Fluxo Unário e Server Streaming

### 1.1 Inicialização Local dos Serviços
Cole abaixo a saída do terminal confirmando o `servico-inventario` escutando na porta `50051` e o `servico-pedidos` na porta `3003` (Porque a 3000 já está ocupada):

![Inicialização dos serviços locais](inicio.png)

### 1.2 Validação Unary RPC (`POST /orders` ➔ `CheckStock`)
* **Requisição enviada:** POST http://localhost:3003/orders -H "Content-Type: application/json" -d {"productId":"123","amount":2}'
* **Status HTTP retornado:** HTTP/1.1 201 Created

![Resposta do pedido unário](unario.png)

### 1.3 Validação Server Streaming (`GET /orders/updates/:category` ➔ `StreamProductUpdates`)
* **Requisição enviada:** curl -i http://localhost:3003/orders/updates/eletronicos
* **Status HTTP retornado:** HTTP/1.1 200 OK

![Resposta das atualizações de produtos](stream.png)

**Logs do recebimento sequencial no terminal (`servico-pedidos`):**
![Eventos recebidos pelo serviço de pedidos](stream-log.png)

---

## Etapa 2 — Client Streaming e Bidirectional Streaming

### 2.1 Geração do Lote Mock (`lote-produtos.json`)
Saída da execução de `node scripts/generate-batch.js`:

![Geração do lote de 1.000 produtos](lote-gerado.png)

### 2.2 Validação Client Streaming (`POST /orders/batch-update` ➔ `UpdateStockBatch`)
* **Requisição enviada:** curl -i -X POST http://localhost:3003/orders/batch-update \
  -H "Content-Type: application/json" \
  -d '{}'
* **Status HTTP retornado:** HTTP/1.1 200 OK

![Resumo do processamento do lote](lote.png)

**Logs do servidor (`servico-inventario`):**
![Contagem dos itens processados](lote-log.png)

### 2.3 Validação Bidirectional Streaming (`POST /orders/live` ➔ `ProcessLiveOrders`)
* **Requisição enviada:** curl -i -X POST http://localhost:3003/orders/live \
  -H "Content-Type: application/json" \
  -d '{"orders":[{"order_id":"ORD-01","product_id":"123","amount":2},{"order_id":"ORD-02","product_id":"456","amount":5},{"order_id":"ORD-03","product_id":"789","amount":1}]}'
* **Status HTTP retornado:** HTTP/1.1 200 OK

![Resultados individuais dos pedidos](live.png)

**Logs da troca simultânea de mensagens:**
![Envio e recebimento dos pedidos](live-log.png)

---

## Etapa 3 — Containerização Individual e Orquestração com Docker Compose

### 3.1 Build e Subida do Ambiente (`docker compose up --build`)
Cole abaixo o trecho final dos logs confirmando que ambos os contêineres subiram sem erros e se conectaram à rede `grpc-net`:

![Inicialização dos contêineres](compose.png)

### 3.2 Contêineres Ativos (`docker compose ps`)
Cole a saída completa do comando `docker compose ps` evidenciando os 2 contêineres em execução (`servico-inventario` e `servico-pedidos`):

![Contêineres ativos e portas publicadas](containers.png)

### 3.3 Revalidação das 4 Rotas em Contêineres (`http://localhost:3000`)
Marque e anexe a evidência (print ou saída de terminal/curl) comprovando que a comunicação gRPC ocorreu entre os contêineres (`servico-pedidos` ➔ `servico-inventario:50051`):

- [X] `POST /orders` (Unary)
- [X] `GET /orders/updates/:category` (Server Streaming)
- [X] `POST /orders/batch-update` (Client Streaming — 1.000 itens)
- [X] `POST /orders/live` (Bidirectional Streaming)

![Chamadas gRPC entre os contêineres](docker-log.png)
![Respostas dos pedidos nos contêineres](docker-live.png)

---

## Checklist Final de Entrega

- [X] `inventory.proto` atualizado com os 4 métodos RPC
- [X] `servico-inventario/` sem a pasta `node_modules` e com `Dockerfile` próprio
- [X] `servico-pedidos/` sem a pasta `node_modules` e com `Dockerfile` próprio
- [X] `docker-compose.yml` na raiz da pasta da atividade
- [X] `EVIDENCIAS.md` completamente preenchido e commitado na branch principal

---

## Observações / Dificuldades Encontradas *(Opcional)*

O principal problema encontrado e enfrentado foi a confusão criada entre as portas, mais de uma vez eu confundi as portas onde a aplicação local estava rodando com as do container, além de ter trocado a porta do host com a do container.
