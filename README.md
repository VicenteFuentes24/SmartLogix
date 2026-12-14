
# 📦 SmartLogix

**Plataforma inteligente de gestión logística para pequeñas y medianas empresas.**

SmartLogix es una plataforma web orientada a optimizar y centralizar los procesos logísticos de PYMEs pertenecientes al sector del comercio electrónico, retail y distribución en Chile.

## 📖 Sobre el proyecto

SmartLogix surge como respuesta a problemáticas asociadas a la gestión ineficiente de inventarios, errores en el procesamiento de pedidos y dificultades en la coordinación de envíos.

La solución integra diferentes procesos operacionales mediante una arquitectura distribuida de microservicios, proporcionando una plataforma modular, escalable y mantenible.

## 🚀 Funcionalidades principales

- Gestión de inventario y control de stock.
- Administración y seguimiento de pedidos.
- Gestión de envíos y despachos.
- Administración de usuarios y roles.
- Procesamiento y gestión de pagos.
- Notificaciones automatizadas.
- Autenticación y autorización mediante JWT.
- Centralización de solicitudes mediante API Gateway.

## 🏗️ Arquitectura de software

SmartLogix utiliza una arquitectura de microservicios que permite separar las responsabilidades del negocio en servicios independientes.

El frontend se comunica con los microservicios mediante un API Gateway, encargado del enrutamiento de solicitudes, autenticación, configuración CORS y limitación de peticiones (Rate Limiting).

### Microservicios

| Microservicio | Responsabilidad |
|---|---|
| Users | Gestión de usuarios, autenticación y roles. |
| Inventory | Administración de productos, inventario y stock. |
| Orders | Creación y seguimiento de pedidos. |
| Shipments | Gestión de envíos y despachos. |
| Payments | Procesamiento y administración de pagos. |
| Notifications | Gestión de notificaciones y mensajería. |

## 🛠️ Stack tecnológico

### Frontend

- React
- JavaScript
- Vite
- Tailwind CSS
- Axios

### Backend

- Java
- Spring Boot
- Spring Cloud Gateway
- Spring Security
- Spring Data JPA
- API REST
- JWT
- PostgreSQL

### Infraestructura e integración

- Docker
- Docker Compose
- RabbitMQ
- Redis

### Pruebas y documentación

- Swagger / OpenAPI
- JaCoCo
- V8 Code Coverage
- Pruebas unitarias

## 🔐 Seguridad

La plataforma contempla diferentes mecanismos de protección y control de acceso:

- Autenticación mediante JSON Web Tokens (JWT).
- Autorización basada en roles.
- Protección de endpoints.
- Configuración de políticas CORS.
- Rate Limiting mediante API Gateway.
- Validación de datos y contratos DTO.

## 🎯 Objetivos del proyecto

- Centralizar los procesos logísticos de las PYMEs.
- Optimizar la gestión de inventario y pedidos.
- Reducir errores operacionales.
- Mejorar la trazabilidad de las operaciones.
- Implementar una arquitectura distribuida y escalable.
- Aplicar buenas prácticas de desarrollo, seguridad y calidad de software.

## 🎓 Contexto académico

Proyecto desarrollado en la asignatura **Desarrollo Fullstack III**, correspondiente a la carrera de Analista Programador de Duoc UC.

**Año:** 2026

### Equipo de desarrollo

- Vicente Fuentes
- Annais León
- Marlon Abreu

---

**SmartLogix — Tecnología e innovación para una logística más eficiente.**
