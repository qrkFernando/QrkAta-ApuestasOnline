# Guía de Solución de Problemas - SportsBet Pro

## Problemas Resueltos ✅

### 1. Error PostCSS Configuration (Frontend)
**Error:** `Failed to load PostCSS config: Unexpected token 'export'`

**Solución:** Cambiar de ES modules a CommonJS en `postcss.config.js`:
```javascript
// ❌ Incorrecto
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} }
}

// ✅ Correcto  
module.exports = {
  plugins: { tailwindcss: {}, autoprefixer: {} }
}
```

### 1.1. Error TailwindCSS v4 Plugin (Frontend)
**Error:** `It looks like you're trying to use 'tailwindcss' directly as a PostCSS plugin`

**Solución:** Instalar TailwindCSS 3.4.3 estable:
```bash
# Desinstalar TailwindCSS v4
npm uninstall tailwindcss @tailwindcss/postcss

# Instalar versión estable
npm install tailwindcss@3.4.3 @tailwindcss/typography
```

```javascript
// postcss.config.js - Configuración tradicional
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

```css
/* src/index.css - Sintaxis tradicional */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 2. Error Path Pattern (Backend)
**Error:** `PathError: Missing parameter name at index 1: *`

**Solución:** Usar middleware genérico en lugar de rutas con wildcards:
```javascript
// ❌ Incorrecto
app.get('*', handler)

// ✅ Correcto
app.use((req, res) => { /* handler */ })
```

### 3. Configuración MySQL (Backend)
**Error:** Warnings sobre opciones deprecated en MySQL2

**Solución:** Remover opciones deprecated del pool de conexiones:
```javascript
// ❌ Opciones deprecated removidas
// acquireTimeout, timeout, reconnect

// ✅ Configuración limpia
const pool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'sports_betting_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
```

---

## Configuración Completa Paso a Paso

### 🗄️ 1. Configurar Base de Datos

```bash
# Conectar a MySQL
mysql -u root -p

# Ejecutar esquemas
mysql -u root -p < database/schema.sql
mysql -u root -p < database/sample_data.sql
```

### ⚙️ 2. Configurar Variables de Entorno

Crear `backend/.env` con tu configuración:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3001

DB_HOST=localhost
DB_PORT=3306
DB_NAME=sports_betting_db
DB_USER=root
DB_PASSWORD=tu_password_mysql

JWT_SECRET=sports_betting_secret_key_cambiar_en_produccion
```

### 🚀 3. Ejecutar Servidores

**Opción A: Script Automático**
```bash
# Ejecutar start-dev.bat (Windows)
start-dev.bat
```

**Opción B: Manual (2 terminales)**
```bash
# Terminal 1: Backend
cd backend
npm install
npm run dev

# Terminal 2: Frontend  
cd frontend
npm install
npm run dev
```

**Opción C: Usando el script raíz**
```bash
npm run dev
```

---

## Problemas Comunes y Soluciones

### 🔴 Backend no inicia

#### Error: "Cannot connect to MySQL"
```bash
# Verificar que MySQL esté ejecutándose
net start mysql80  # Windows
# o
brew services start mysql  # macOS
# o  
sudo systemctl start mysql  # Linux

# Verificar conexión
mysql -u root -p -e "SELECT 1;"
```

#### Error: "Database does not exist"
```bash
# Crear base de datos manualmente
mysql -u root -p -e "CREATE DATABASE sports_betting_db;"
mysql -u root -p < database/schema.sql
```

#### Error: "Port 5000 already in use"
```bash
# Cambiar puerto en backend/.env
PORT=5001

# O matar proceso existente (Windows)
netstat -ano | findstr :5000
taskkill /PID [PID_NUMBER] /F
```

### 🔵 Frontend no inicia

#### Error: "Port 3000 in use"
Vite automáticamente usa el siguiente puerto disponible (3001, 3002, etc.)

#### Error: "Cannot resolve module"
```bash
cd frontend
npm install
```

#### Error: Tailwind CSS no funciona
```bash
# Verificar configuración PostCSS
# postcss.config.js debe usar module.exports

# Verificar que Tailwind esté importado en src/index.css
@tailwind base;
@tailwind components;  
@tailwind utilities;
```

### 🟡 Problemas de Base de Datos

#### Error: "Access denied for user"
```sql
-- Crear usuario y permisos (en MySQL como root)
CREATE USER 'sports_user'@'localhost' IDENTIFIED BY 'password123';
GRANT ALL PRIVILEGES ON sports_betting_db.* TO 'sports_user'@'localhost';
FLUSH PRIVILEGES;
```

#### Error: "Table doesn't exist"
```bash
# Re-ejecutar esquema
mysql -u root -p sports_betting_db < database/schema.sql
```

### 🟢 Problemas de Conexión

#### Frontend no puede conectar al Backend
Verificar que:
1. Backend esté ejecutándose en puerto 5000
2. No haya problemas de CORS
3. URLs en frontend apunten a `http://localhost:5000`

#### Socket.IO no conecta
Verificar que:
1. Backend tenga Socket.IO configurado
2. Frontend use la URL correcta para Socket.IO
3. No hay bloqueo de firewall

---

## Verificación de Estado

### ✅ Backend Health Check
```bash
curl http://localhost:5001/health
# Respuesta esperada: {"status":"OK","timestamp":"..."}
```

### ✅ Frontend Loading
Abrir http://localhost:3000 en navegador
- Debería cargar la página principal
- No errores en consola del navegador

### ✅ Base de Datos
```sql
USE sports_betting_db;
SELECT COUNT(*) FROM users; -- Debería retornar 3
SELECT COUNT(*) FROM events; -- Debería retornar varios eventos
```

---

## Logs y Debugging

### Backend Logs
```bash
cd backend
npm run dev
# Logs aparecen en consola
```

### Frontend Logs
- Abrir DevTools (F12)
- Tab Console para errores JavaScript
- Tab Network para errores de API

### Base de Datos Logs
```sql
-- Activar query log (opcional)
SET GLOBAL general_log = 'ON';
SET GLOBAL log_output = 'TABLE';
SELECT * FROM mysql.general_log ORDER BY event_time DESC LIMIT 10;
```

---

## Estado Actual: ✅ FUNCIONANDO

- ✅ Backend ejecutándose en http://localhost:5001
- ✅ Frontend ejecutándose en http://localhost:3000  
- ✅ Base de datos conectada
- ✅ Socket.IO configurado
- ✅ Usuarios demo creados
- ✅ TailwindCSS 3.4.3 configurado correctamente

### Credenciales de Prueba
```
Email: admin@demo.com
Password: password123

Email: john@demo.com
Password: password123

Email: jane@demo.com  
Password: password123
```

---

## Próximos Pasos

1. **Verificar funcionalidad**: Probar login, registro, navegación
2. **Desarrollar páginas**: Completar Dashboard, Sports, etc.
3. **Testing**: Probar todas las funcionalidades
4. **Optimizar**: Mejorar rendimiento y UX
5. **Deploy**: Preparar para producción

¡La plataforma SportsBet Pro está lista y funcionando! 🚀