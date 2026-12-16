sleep 2

for i in {1..10}; do
    curl -sS -o /dev/null -w "HTTP %{http_code}\n" http://localhost:8081
done

sleep 2
curl -sS -o /dev/null -w "Após aguardar: HTTP %{http_code}\n" http://localhost:8081