$token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxaWhicWNocnVubWtpc2hwZGxsIiwicm9sZSI6InNlcnZpZV9yb2xlIiwiaWF0IjoxNzgyMjc4NDcyLCJleHAiOjIwOTc4NTQ0NzJ9.S5BcUs_ldIEYGyxBwOFeHX9iH1L0r6X2AEP2C1CsvWw'
$body = '{"mailer_autoconfirm":true}'
$uri = 'https://api.supabase.com/v1/projects/hqihbqchrunmkishpdl/auth/settings'
$headers = @{
    Authorization = "Bearer $token"
    'Content-Type' = 'application/json'
}
Invoke-RestMethod -Method PATCH -Uri $uri -Headers $headers -Body $body
