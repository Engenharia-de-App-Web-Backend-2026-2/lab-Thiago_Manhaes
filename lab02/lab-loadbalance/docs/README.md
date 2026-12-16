# Lab 01: Balanceamento de Carga com Nginx

**Aluno:** Thiago Manhães da Conceição.

## 1. Ajuste de Porta (8081)

A porta 8080 do computador está ocupada por outra aplicação. Por isso, o balanceador utiliza a porta 8081, com mapeamento `8081:8081` no Docker Compose e `listen 8081` no Nginx. O script de carga acessa `http://localhost:8081`.

![Saída do docker compose ps e do curl para a porta 8081](01-ajuste-de-porta.png)

## 2. Teste dos Algoritmos de Balanceamento

### 2.1. Round Robin com Peso (Weighted)
*Qual configuração foi aplicada no `nginx.conf`?*

![Configuração do Nginx utilizando o Round Robin com pesos](02-configuracao-ngix.png)

*Evidência da distribuição desproporcional (saída do terminal):*

A evidência foi produzida utilizando o script **load_test.sh**.

![Contagem de requisições](02-script-de-contagem-de-requisicoes.png)

### 2.2. IP Hash (Persistência de Sessão)
*Evidência de que o tráfego foi fixado em um único nó:*

![Saída do terminal com a contagem de requisições usando o IP Hash](03-ip-hash-saida-terminal.png)

### 2.3. Least Connections
*Trecho de configuração aplicado:*

![Saída do terminal mostrando a configuração aplicada](04-least-connection-configuracao.png)

## 3. Segurança e Rastreabilidade

### 3.1. Rate Limiting
*Evidência do bloqueio por excesso de requisições (comprovando o erro 503):*

Para produzir a evidência foi utilizado o script **req_test.sh**.

![Saída do terminal com o bloqueio.](05-bloqueio-rate-limit.png)

### 3.2. Injeção de Headers de Proxy
*Evidência da aplicação back-end recebendo o IP real do cliente:*

![Retorno do curl mostrand os headers recebidos](06-curl-headers.png)

## 4. Análise: Limitações da versão Open Source
**Pergunta:** Por que a versão Open Source do Nginx não possui suporte nativo aos algoritmos de *Least Response Time* e *Adaptive Routing*? Como essas limitações são tratadas no mercado?

**Resposta:**
Se tratava, muito provavelmente, de uma decisão comercial com o objetivo de diferenciar a versão proprietária da aberta. Essa limitação podia ser contornada através do uso de extensões próprias, de adaptações utilizando os recursos existentes, como least_conn com pesos (weight), timeouts e mecanismos passivos de detecção de falhas (fail_timeout e max_fails), ou da delegação do balanceamento baseado em latência para serviços gerenciados, como o Cloudflare Load Balancing