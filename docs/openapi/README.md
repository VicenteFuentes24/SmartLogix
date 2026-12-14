# Documentacion OpenAPI - SmartLogix

Esta carpeta contiene los archivos JSON OpenAPI generados desde Swagger para los microservicios de SmartLogix.

## Archivos esperados

- `users-openapi.json`: endpoints de registro, login, perfil, direcciones y administracion de usuarios.
- `inventory-openapi.json`: endpoints de productos, categorias y control de stock.
- `orders-openapi.json`: endpoints de ordenes, detalle, estado y eventos internos.
- `payments-openapi.json`: endpoints de pagos, consulta por orden y compensacion de reembolso.
- `shipments-openapi.json`: endpoints de envios, consulta por orden/usuario y actualizacion de estado.
- `notifications-openapi.json`: endpoints de notificaciones, no leidas, lectura y administracion.

## URLs locales de Swagger UI

- Users: http://localhost:8081/swagger-ui/index.html
- Orders: http://localhost:8082/swagger-ui/index.html
- Shipments: http://localhost:8083/swagger-ui/index.html
- Payments: http://localhost:8084/swagger-ui/index.html
- Inventory: http://localhost:8085/swagger-ui/index.html
- Notifications: http://localhost:8086/swagger-ui/index.html

## Regenerar JSON OpenAPI

Con los servicios levantados, ejecutar desde la raiz del proyecto:

```powershell
Invoke-WebRequest http://localhost:8081/v3/api-docs -OutFile docs\openapi\users-openapi.json
Invoke-WebRequest http://localhost:8085/v3/api-docs -OutFile docs\openapi\inventory-openapi.json
Invoke-WebRequest http://localhost:8082/v3/api-docs -OutFile docs\openapi\orders-openapi.json
Invoke-WebRequest http://localhost:8084/v3/api-docs -OutFile docs\openapi\payments-openapi.json
Invoke-WebRequest http://localhost:8083/v3/api-docs -OutFile docs\openapi\shipments-openapi.json
Invoke-WebRequest http://localhost:8086/v3/api-docs -OutFile docs\openapi\notifications-openapi.json