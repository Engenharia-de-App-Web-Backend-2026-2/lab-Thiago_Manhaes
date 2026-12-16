# Etapa 1

## Saída do 'docker compose ps'
![alt text](image.png)

### Saída da requisição do curl a rota /api/status 
![alt text](image-3.png)

### Saída da requisição do curl a rota /api/acess
![alt text](image-2.png)

### Comando do Postgres mostrando a persistência dos dados
![alt text](image-4.png)

# Etapa 2

## Saída do 'docker compose ps'
![alt text](image-5.png)

## Saída do script req_scrip.sh
Requisiçẽos para /api/access, comprovando a alternância do campo handled_by entre os 3 contêineres diferentes enquanto total_historical_hits continua incrementando de forma linear. Evidência produzida usando o script **req_script.sh**.

![alt text](image-6.png)