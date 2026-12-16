# 🐳 Laboratório Prático: Docker (Portas, Env e Volumes)

**Disciplina:** Engenharia de Aplicações Web Backend  
**Aluno:** [Seu Nome Completo]  
  

---

## 🎯 Passo 1: Mapeamento de Portas
**Objetivo:** Compreender a diferença entre a porta do host e a porta do container.

- **Comando executado para subir o container (`container-portas`):**
\`\`\`bash
# Insira aqui o comando executado
\`\`\`

- **Evidência (Print ou Saída do Terminal) do acesso em `http://localhost:9090`:**

![Resposta da API em localhost:9090](images/docker_img_2.png)

![Containers no Docker Desktop, incluindo o mapeamento 9090:4000](images/docker_img_1.png)


---

## 🎯 Passo 2: Variáveis de Ambiente (Configuração Dinâmica)
**Objetivo:** Demonstração do padrão *The Twelve-Factor App* injetando comportamentos diferentes na mesma imagem.

- **Comandos executados para subir os containers (`container-prod` e `container-test`):**
\`\`\`bash
# Insira aqui os comandos executados
\`\`\`

- **Evidência do acesso em `http://localhost:8081/info` (Produção):**

![Resposta de produção em localhost:8081/info](images/docker_img_3.png)

- **Evidência do acesso em `http://localhost:8082/info` (Testes):**

![Resposta de testes em localhost:8082/info](images/docker_img_4.png)

**Registro complementar dos containers e portas:**

![Saída de docker ps com container-prod e container-test nas portas 8081 e 8082](images/image-1.png)

*(Opcional)* **Utilizou o arquivo `.env`? Descreva brevemente como foi feito:**
> *[Sua resposta aqui, se aplicável]*

---

## 🎯 Passo 3: Volumes e Bind Mounts
**Objetivo:** Leitura de dados do sistema hospedeiro em tempo real sem reconstruir a imagem.

- **Comando executado para subir o container com o volume (`container-volume`):**
\`\`\`bash
# Insira aqui o comando executado
\`\`\`

- **Evidência 1: Acesso em `http://localhost:8083/aviso` (Texto Original):**

![Resposta de /aviso na primeira captura disponível, já contendo texto alterado no host](images/image-3.png)


- **Evidência 2: Acesso em `http://localhost:8083/aviso` (Após alterar o arquivo `aviso.txt` localmente):**

![Resposta de /aviso com a mensagem ampliada após a alteração](images/image-4.png)


---

## 🛡️ Passo 4: Análise Teórica e Boas Práticas (.dockerignore)

**Justifique, sob uma visão arquitetural de CI/CD, por que é crítico ignorar arquivos locais (como `.env`, `aviso.txt` e pastas de `dados/`) na construção da imagem utilizando o `.dockerignore`:**

> *[Escreva sua justificativa teórica aqui. Lembre-se de abordar os conceitos de vazamento de credenciais/chaves de acesso e inchaço (bloat) da imagem final]*
