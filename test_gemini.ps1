$token = $env:GEMINI_API_KEY
$body = '{"contents":[{"parts":[{"text":"Hello, are you active?"}]}]}'
$uri = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$token"
$headers = @{ 'Content-Type' = 'application/json' }
try {
    $res = Invoke-RestMethod -Method Post -Uri $uri -Headers $headers -Body $body
    Write-Host "Success with gemini-2.5-flash!"
    Write-Host ($res.candidates[0].content.parts[0].text)
} catch {
    Write-Host "Failed: $_"
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        Write-Host "Error Body: $($reader.ReadToEnd())"
    }
}
