# 📸 Evidencias — Módulo de Cursos

## 👥 Integrantes

- Daniel Eduardo Bautista Pacheco - 1152389
- Jeiner Duvan Carvajal Araque - 1152343
---

## ✅ Funcionalidades implementadas

### Backend
- Modelo `Course` con campos: `name`, `description`, `duration_hours`, `price`, `level`, `is_active`, `created_at`
- Serializer con validaciones: duración > 0, precio >= 0, nombre no vacío
- ViewSet completo con todos los métodos HTTP (GET, POST, PUT, PATCH, DELETE)
- Filtros por `level` e `is_active`
- Búsqueda por `name` y `description`
- Ordenamiento por `price`, `duration_hours` y `created_at`
- Documentación automática en Swagger (`/swagger/`)

### Frontend
- Vista `/dashboard/courses` con listado completo de cursos
- Formulario de creación usando React Hook Form con validaciones visibles
- Edición de cursos existentes
- Eliminación con modal de confirmación
- Manejo de estados de carga y error

---

## 🖼️ Capturas

| Archivo | Descripción |
|---------|-------------|
| `swagger.png` | Endpoint `/api/courses/` documentado en Swagger |
| `listado-cursos.png` | Vista del listado de cursos en el frontend |
| `formulario-cursos.png` | Formulario de creación/edición de cursos |