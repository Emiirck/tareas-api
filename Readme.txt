1 Listar (GET /tareas)
Invoke-RestMethod http://localhost:3000/tareas

2 Crear (POST /tareas)
$body = @{
  titulo = "Primera tarea"
  descripcion = "demo"
  completada = $false
} | ConvertTo-Json

"Invoke-RestMethod -Method Post -Uri http://localhost:3000/tareas -ContentType "application/json" -Body $body"

3 Obtener por id (GET /tareas/:id)
Invoke-RestMethod http://localhost:3000/tareas/1

4 Actualizar (PUT /tareas/:id)
$update = @{
  completada = $true
  descripcion = "demo actualizada"
} | ConvertTo-Json

Invoke-RestMethod -Method Put -Uri http://localhost:3000/tareas/1 -ContentType "application/json" -Body

5 Eliminar (DELETE /tareas/:id)
Invoke-RestMethod -Method Delete -Uri http://localhost:3000/tareas/1

6 Ver un 404 controlado (id inexistente)
try {
  Invoke-RestMethod http://localhost:3000/tareas/9999
} catch {
  $_.Exception.Response.StatusCode          # 404
  $_.ErrorDetails.Message                   # cuerpo JSON del error
}

No se profe como subo algo de postgresql :(   )

Crear Tablas
"C:\Program Files\PostgreSQL\16\bin\psql.exe" -h localhost -U tareas_user -d tareas_db -f schema.sql

Insertar datos
"C:\Program Files\PostgreSQL\16\bin\psql.exe" -h localhost -U tareas_user -d tareas_db -f seed.sql