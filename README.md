# SportsBet Pro - Online Sports Betting Platform

Una plataforma completa de apuestas deportivas online con arquitectura moderna, autenticación segura, notificaciones en tiempo real y gestión avanzada de transacciones.

## 🚀 Características Principales

### Funcionalidades de Usuario
- **Registro y Autenticación Segura**: Sistema JWT con tokens de actualización
- **Gestión de Perfil**: Actualización de datos personales y configuración de cuenta
- **Gestión de Saldo**: Depósitos y retiros simulados con historial completo
- **Sistema de Apuestas**: Colocación de apuestas en múltiples deportes
- **Historial de Apuestas**: Seguimiento detallado de todas las apuestas realizadas
- **Notificaciones**: Sistema de notificaciones en tiempo real

### Funcionalidades de Apuestas
- **Múltiples Deportes**: Fútbol, baloncesto, tenis, fútbol americano, béisbol
- **Cuotas en Tiempo Real**: Actualizaciones automáticas de probabilidades
- **Eventos Live**: Seguimiento de eventos en vivo con actualizaciones de marcadores
- **Tipos de Apuesta**: 1X2, Over/Under, Both Teams to Score, etc.
- **Estadísticas**: Análisis detallado de rendimiento y estadísticas de apuestas

### Funcionalidades Técnicas
- **Tiempo Real**: Socket.IO para actualizaciones instantáneas
- **Seguridad**: Autenticación JWT, validación de datos, rate limiting
- **Base de Datos**: MySQL con transacciones ACID
- **API RESTful**: Endpoints bien documentados y estructurados
- **Frontend Responsive**: Interfaz adaptativa para todos los dispositivos

## 🛠️ Stack Tecnológico

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Base de Datos**: MySQL 8.0
- **Tiempo Real**: Socket.IO
- **Autenticación**: JWT (jsonwebtoken)
- **Encriptación**: bcryptjs
- **Validación**: Validación personalizada
- **Logging**: Morgan
- **Seguridad**: Helmet, CORS, Rate Limiting

### Frontend
- **Framework**: React 18 con TypeScript
- **Build Tool**: Vite
- **Enrutamiento**: React Router v6
- **Estilos**: Tailwind CSS
- **Iconos**: Lucide React
- **HTTP Client**: Axios
- **Tiempo Real**: Socket.IO Client

### Base de Datos
- **Motor**: MySQL 8.0
- **ORM**: Consultas SQL nativas con mysql2
- **Transacciones**: Soporte completo para ACID
- **Índices**: Optimizados para rendimiento

## 📁 Estructura del Proyecto

```
sports-betting-platform/
├── backend/                    # Servidor Node.js/Express
│   ├── config/                # Configuración de base de datos
│   ├── controllers/           # Lógica de controladores
│   ├── middleware/            # Middleware personalizado
│   ├── models/               # Modelos de datos
│   ├── routes/               # Rutas de API
│   ├── socket/               # Manejo de Socket.IO
│   ├── services/             # Lógica de negocio
│   ├── utils/                # Utilidades
│   ├── .env                  # Variables de entorno
│   └── server.js             # Punto de entrada del servidor
├── frontend/                  # Aplicación React
│   ├── public/               # Archivos estáticos
│   ├── src/
│   │   ├── components/       # Componentes reutilizables
│   │   ├── contexts/         # Context providers (Auth, Socket)
│   │   ├── hooks/            # Custom hooks
│   │   ├── pages/            # Componentes de página
│   │   ├── services/         # Servicios API
│   │   ├── types/            # Definiciones TypeScript
│   │   ├── utils/            # Utilidades y helpers
│   │   └── App.tsx           # Componente principal
│   ├── index.html            # HTML principal
│   └── vite.config.ts        # Configuración Vite
├── database/                  # Scripts de base de datos
│   └── schema.sql            # Esquema completo de DB
└── docs/                     # Documentación adicional
```

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18 o superior
- MySQL 8.0 o superior
- npm o yarn

### 1. Clonar el Repositorio
```bash
git clone <repository-url>
cd sports-betting-platform
```

### 2. Configurar Base de Datos
```bash
# Conectar a MySQL
mysql -u root -p

# Ejecutar el script de esquema
mysql -u root -p < database/schema.sql
```

### 3. Configurar Backend
```bash
cd backend
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones
```

**Configuración de .env:**
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=sports_betting_db
DB_USER=root
DB_PASSWORD=tu_password_aqui

JWT_SECRET=tu_clave_secreta_super_segura
JWT_EXPIRE=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_app_password
```

### 4. Configurar Frontend
```bash
cd frontend
npm install
```

### 5. Ejecutar el Proyecto

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

La aplicación estará disponible en:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📊 Esquema de Base de Datos

### Tablas Principales

#### Users (Usuarios)
- Información personal y autenticación
- Gestión de saldo y estado de cuenta
- Sistema de bloqueo por intentos fallidos

#### Sports & Events (Deportes y Eventos)
- Catálogo de deportes disponibles
- Eventos programados, en vivo y finalizados
- Información de equipos y resultados

#### Odds & Bet Types (Cuotas y Tipos de Apuesta)
- Diferentes tipos de apuesta por deporte
- Cuotas dinámicas con actualizaciones en tiempo real
- Sistema de activación/desactivación

#### Bets (Apuestas)
- Registro completo de apuestas realizadas
- Estados: pendiente, ganada, perdida, cancelada
- Cálculo automático de pagos

#### Transactions (Transacciones)
- Historial completo de movimientos financieros
- Depósitos, retiros y movimientos de apuestas
- Trazabilidad completa para auditorías

#### Notifications (Notificaciones)
- Sistema de notificaciones en tiempo real
- Diferentes tipos: resultados, depósitos, promociones
- Estado de lectura y gestión

## 🔐 Seguridad

### Autenticación y Autorización
- **JWT Tokens**: Tokens seguros con expiración automática
- **Refresh Tokens**: Renovación automática de sesiones
- **Password Hashing**: bcryptjs con salt rounds altos
- **Account Locking**: Bloqueo temporal tras intentos fallidos

### Validación y Sanitización
- **Input Validation**: Validación exhaustiva en frontend y backend
- **SQL Injection Protection**: Prepared statements
- **XSS Protection**: Sanitización de entrada de usuarios
- **Rate Limiting**: Límites de solicitudes por IP

### Transacciones Seguras
- **ACID Compliance**: Transacciones atómicas en base de datos
- **Balance Validation**: Verificación de saldo en cada operación
- **Audit Trail**: Registro completo de todas las transacciones

## 🌐 API Endpoints

### Autenticación
```
POST /api/auth/register     # Registro de usuario
POST /api/auth/login        # Inicio de sesión
POST /api/auth/refresh      # Renovar token
POST /api/auth/logout       # Cerrar sesión
```

### Usuarios
```
GET    /api/users/profile       # Obtener perfil
PUT    /api/users/profile       # Actualizar perfil
GET    /api/users/balance       # Obtener saldo
POST   /api/users/deposit       # Depositar fondos
POST   /api/users/withdraw      # Retirar fondos
GET    /api/users/transactions  # Historial de transacciones
GET    /api/users/bets          # Historial de apuestas
```

### Deportes y Eventos
```
GET    /api/sports                    # Listar deportes
GET    /api/sports/{id}/events        # Eventos por deporte
GET    /api/sports/events/{id}        # Detalles de evento
GET    /api/sports/live/events        # Eventos en vivo
GET    /api/sports/upcoming/events    # Próximos eventos
```

### Apuestas
```
POST   /api/betting/place          # Realizar apuesta
GET    /api/betting/{id}            # Detalles de apuesta
PUT    /api/betting/{id}/cancel     # Cancelar apuesta
GET    /api/betting/user/stats      # Estadísticas de usuario
```

## ⚡ Socket.IO Events

### Cliente → Servidor
```javascript
join_event(eventId)              // Unirse a evento
leave_event(eventId)             // Salir de evento
join_sport(sportId)              // Unirse a deporte
bet_placed(betData)              // Apuesta realizada
request_odds_update(eventId)     // Solicitar cuotas
request_balance_update()         // Solicitar saldo
```

### Servidor → Cliente
```javascript
odds_update(data)                // Actualización de cuotas
live_event_update(data)          // Actualización de evento
bet_result(data)                 // Resultado de apuesta
balance_change(data)             // Cambio de saldo
new_bet(data)                    // Nueva apuesta en evento
```

## 🧪 Datos de Prueba

### Usuario Demo
```
Email: admin@demo.com
Password: password123
```

### Eventos de Ejemplo
El sistema incluye eventos pre-configurados en múltiples deportes con cuotas realistas para pruebas.

## 🚀 Despliegue

### Producción
1. **Variables de Entorno**: Configurar todas las variables para producción
2. **Base de Datos**: Configurar MySQL en servidor de producción
3. **SSL**: Configurar certificados SSL
4. **Proxy Reverso**: Configurar Nginx/Apache
5. **PM2**: Usar PM2 para gestión de procesos Node.js

### Docker (Opcional)
```bash
# Construir imagen
docker build -t sportsbet-pro .

# Ejecutar con docker-compose
docker-compose up -d
```

## 📈 Métricas y Monitoreo

### Métricas Implementadas
- Transacciones por segundo
- Usuarios activos en tiempo real
- Eventos en vivo
- Volumen de apuestas
- Tiempo de respuesta de API

### Logging
- Todas las transacciones financieras
- Intentos de autenticación
- Errores de sistema
- Actividad de apuestas

## 🔄 Roadmap

### Fase 1 (Completada)
- ✅ Arquitectura base del sistema
- ✅ Autenticación y autorización
- ✅ Gestión de usuarios y saldos
- ✅ Sistema básico de apuestas
- ✅ Interfaz responsive

### Fase 2 (En Desarrollo)
- 🔄 Dashboard completo de usuario
- 🔄 Página detallada de eventos
- 🔄 Sistema avanzado de notificaciones
- 🔄 Análisis y estadísticas detalladas

### Fase 3 (Planeada)
- 📋 Integración con APIs deportivas reales
- 📋 Sistema de promociones y bonos
- 📋 Chat en vivo y soporte
- 📋 Aplicación móvil nativa

## 🤝 Contribución

1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit cambios (`git commit -am 'Agregar nueva característica'`)
4. Push a la rama (`git push origin feature/nueva-caracteristica`)
5. Crear Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🆘 Soporte

Para soporte técnico o preguntas:
- Crear un issue en GitHub
- Contactar al equipo de desarrollo
- Revisar la documentación en `/docs`

## 🙏 Agradecimientos

- Equipo de desarrollo
- Comunidad de código abierto
- Proveedores de APIs deportivas
- Testing community

---

**Nota**: Este es un proyecto educativo y de demostración. Para uso en producción, implementar medidas adicionales de seguridad y cumplimiento legal.