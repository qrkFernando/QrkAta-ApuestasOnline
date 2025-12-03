# Arquitectura del Sistema - SportsBet Pro

## Visión General de la Arquitectura

SportsBet Pro utiliza una arquitectura de microservicios moderna con separación clara entre frontend y backend, implementando patrones de diseño robustos y escalables.

## Diagrama de Arquitectura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Client  │    │  Node.js API    │    │   MySQL DB      │
│   (Frontend)    │◄──►│   (Backend)     │◄──►│   (Database)    │
│                 │    │                 │    │                 │
│ - React Router  │    │ - Express.js    │    │ - Users         │
│ - Axios         │    │ - Socket.IO     │    │ - Events        │
│ - Socket.IO     │    │ - JWT Auth      │    │ - Bets          │
│ - Tailwind CSS  │    │ - Middleware    │    │ - Transactions  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │                       │
         └───────────────────────┘
              WebSocket Connection
              (Real-time Updates)
```

## Componentes del Sistema

### 1. Frontend (React + TypeScript)

#### Estructura de Componentes
```
src/
├── components/          # Componentes reutilizables
│   ├── Navbar.tsx      # Barra de navegación
│   └── ProtectedRoute.tsx # Rutas protegidas
├── contexts/           # Context Providers
│   ├── AuthContext.tsx # Gestión de autenticación
│   └── SocketContext.tsx # Gestión de Socket.IO
├── pages/              # Páginas principales
│   ├── Home.tsx        # Página principal
│   ├── Login.tsx       # Inicio de sesión
│   ├── Register.tsx    # Registro
│   ├── Dashboard.tsx   # Panel de usuario
│   └── Sports.tsx      # Lista de deportes
├── services/           # Servicios API
│   └── api.ts          # Cliente HTTP
├── types/              # Definiciones TypeScript
│   └── index.ts        # Tipos globales
└── utils/              # Utilidades
    └── toast.ts        # Sistema de notificaciones
```

#### Patrones Implementados
- **Context Pattern**: Para estado global (Auth, Socket)
- **Custom Hooks**: Para lógica reutilizable
- **Component Composition**: Para flexibilidad y reutilización
- **Error Boundaries**: Para manejo de errores
- **Lazy Loading**: Para optimización de carga

### 2. Backend (Node.js + Express)

#### Estructura del Servidor
```
backend/
├── config/             # Configuración
│   └── database.js     # Conexión MySQL
├── controllers/        # Lógica de controladores
├── middleware/         # Middleware personalizado
│   ├── auth.js         # Autenticación JWT
│   └── validation.js   # Validación de datos
├── models/             # Modelos de datos
│   ├── User.js         # Modelo Usuario
│   └── Bet.js          # Modelo Apuesta
├── routes/             # Rutas API
│   ├── auth.js         # Autenticación
│   ├── users.js        # Gestión usuarios
│   ├── sports.js       # Deportes y eventos
│   ├── betting.js      # Sistema de apuestas
│   └── transactions.js # Transacciones
├── socket/             # Socket.IO
│   └── socketHandler.js # Manejo en tiempo real
└── server.js           # Punto de entrada
```

#### Patrones Implementados
- **MVC Pattern**: Separación modelo-vista-controlador
- **Repository Pattern**: Abstracción de acceso a datos
- **Middleware Pattern**: Para procesamiento de solicitudes
- **Observer Pattern**: Para eventos en tiempo real
- **Strategy Pattern**: Para diferentes tipos de apuesta

### 3. Base de Datos (MySQL)

#### Diseño Relacional
```sql
Users (1) ──────── (N) Bets ──────── (1) Events
  │                   │                 │
  │                   │                 │
  └── (1:N) ──── Transactions     (1:N) ── Odds
                      │                 │
                      │                 │
              Notifications        Bet_Types
```

#### Optimizaciones
- **Índices Compuestos**: Para consultas frecuentes
- **Particionamiento**: Por fecha en tablas grandes
- **Normalización**: Hasta 3NF para consistencia
- **Desnormalización Selectiva**: Para rendimiento en consultas

## Flujos de Datos Principales

### 1. Flujo de Autenticación
```
Client Request → Middleware Auth → JWT Validation → Database Check → Response
```

### 2. Flujo de Apuesta
```
Bet Request → Validation → Balance Check → Database Transaction → Socket Broadcast → Response
```

### 3. Flujo de Tiempo Real
```
Event Update → Database → Socket Handler → Connected Clients → UI Update
```

## Seguridad en Capas

### Nivel de Red
- **HTTPS**: Cifrado en tránsito
- **CORS**: Control de origen cruzado
- **Rate Limiting**: Protección contra ataques

### Nivel de Aplicación
- **JWT**: Tokens seguros con expiración
- **bcrypt**: Hash de contraseñas
- **Input Validation**: Sanitización de entrada
- **SQL Injection**: Prepared statements

### Nivel de Base de Datos
- **Transacciones ACID**: Consistencia de datos
- **Roles y Permisos**: Acceso controlado
- **Backup Automático**: Protección de datos
- **Auditoría**: Logging de operaciones

## Escalabilidad

### Horizontal
- **Load Balancer**: Nginx/HAProxy
- **Database Sharding**: Particionamiento horizontal
- **Microservicios**: Separación por dominio
- **CDN**: Distribución de contenido estático

### Vertical
- **Database Indexing**: Optimización de consultas
- **Caching**: Redis para datos frecuentes
- **Connection Pooling**: Gestión eficiente de conexiones
- **Lazy Loading**: Carga diferida de recursos

## Monitoreo y Observabilidad

### Métricas de Sistema
```javascript
// Ejemplo de métricas implementadas
{
  "api": {
    "requests_per_second": 150,
    "average_response_time": "45ms",
    "error_rate": "0.2%"
  },
  "database": {
    "connections_active": 25,
    "queries_per_second": 800,
    "slow_queries": 2
  },
  "websocket": {
    "connected_users": 1250,
    "messages_per_second": 50,
    "connection_errors": 0
  }
}
```

### Logging Estructurado
```javascript
// Formato de logs implementado
{
  "timestamp": "2024-01-01T10:00:00Z",
  "level": "INFO",
  "service": "betting-api",
  "user_id": "12345",
  "action": "place_bet",
  "event_id": "67890",
  "amount": 50.00,
  "duration": "120ms",
  "status": "success"
}
```

## Patrones de Diseño Implementados

### 1. Frontend Patterns

#### Observer Pattern (Context API)
```typescript
// AuthContext implementa el patrón Observer
const AuthProvider: React.FC = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  
  const login = async (credentials: LoginForm) => {
    // Notifica a todos los suscriptores del cambio
    const response = await apiService.login(credentials);
    setUser(response.data.user);
  };
  
  return (
    <AuthContext.Provider value={{ user, login }}>
      {children}
    </AuthContext.Provider>
  );
};
```

#### Factory Pattern (API Service)
```typescript
// ApiService actúa como factory para requests HTTP
class ApiService {
  private api: AxiosInstance;
  
  constructor() {
    this.api = this.createAxiosInstance();
  }
  
  private createAxiosInstance(): AxiosInstance {
    return axios.create({
      baseURL: '/api',
      interceptors: [/* configuración */]
    });
  }
}
```

### 2. Backend Patterns

#### Repository Pattern
```javascript
// User model encapsula acceso a datos
class User {
  static async findById(id) {
    const query = 'SELECT * FROM users WHERE id = ?';
    return await db.query(query, [id]);
  }
  
  static async create(userData) {
    // Lógica de creación encapsulada
  }
}
```

#### Strategy Pattern
```javascript
// Diferentes estrategias para tipos de apuesta
class BetProcessor {
  constructor(strategy) {
    this.strategy = strategy;
  }
  
  process(bet) {
    return this.strategy.calculate(bet);
  }
}

class MatchResultStrategy {
  calculate(bet) {
    // Lógica específica para 1X2
  }
}
```

### 3. Database Patterns

#### Unit of Work Pattern
```javascript
// Transacciones como unidades de trabajo
async function placeBet(betData) {
  const queries = [
    { sql: 'INSERT INTO bets ...', params: [...] },
    { sql: 'UPDATE users SET balance ...', params: [...] },
    { sql: 'INSERT INTO transactions ...', params: [...] }
  ];
  
  return await db.transaction(queries);
}
```

## Consideraciones de Rendimiento

### Frontend
- **Code Splitting**: Carga por rutas
- **Memoization**: React.memo, useMemo
- **Virtual Scrolling**: Para listas grandes
- **Image Optimization**: Lazy loading de imágenes

### Backend
- **Connection Pooling**: MySQL connection pool
- **Query Optimization**: Índices estratégicos
- **Caching**: En memoria para datos frecuentes
- **Compression**: Gzip para responses

### Database
- **Index Strategy**: Índices compuestos optimizados
- **Query Analysis**: EXPLAIN para optimización
- **Partitioning**: Por fecha en tablas históricas
- **Read Replicas**: Para consultas de solo lectura

## Manejo de Estados Complejos

### Frontend State Management
```typescript
// Estado global con Context + Reducer
interface AppState {
  auth: AuthState;
  betting: BettingState;
  socket: SocketState;
}

const appReducer = (state: AppState, action: Action) => {
  switch (action.type) {
    case 'AUTH_LOGIN':
      return { ...state, auth: authReducer(state.auth, action) };
    case 'BET_PLACED':
      return { ...state, betting: bettingReducer(state.betting, action) };
  }
};
```

### Backend State Management
```javascript
// Estado de conexiones Socket.IO
class ConnectionManager {
  constructor() {
    this.connectedUsers = new Map();
    this.eventRooms = new Map();
  }
  
  addUserToEvent(userId, eventId) {
    // Gestión de estado de conexiones
  }
}
```

## Configuración de Despliegue

### Desarrollo
```yaml
# docker-compose.dev.yml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    volumes: ["./frontend:/app"]
    
  backend:
    build: ./backend  
    ports: ["5000:5000"]
    volumes: ["./backend:/app"]
    
  database:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: sports_betting_db
```

### Producción
```yaml
# docker-compose.prod.yml
version: '3.8'
services:
  nginx:
    image: nginx:alpine
    ports: ["80:80", "443:443"]
    
  backend:
    image: sportsbet-backend:latest
    environment:
      NODE_ENV: production
      
  database:
    image: mysql:8.0
    volumes: ["./data:/var/lib/mysql"]
```

Esta arquitectura proporciona una base sólida, escalable y mantenible para la plataforma de apuestas deportivas, implementando las mejores prácticas de la industria.