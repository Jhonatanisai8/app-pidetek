# 📜 Reglas de Nomenclatura y Convenciones del Proyecto (PedidoFlow)

> [!IMPORTANT]
> **REGLA OBLIGATORIA PARA TODOS LOS AGENTES DE CÓDIGO (Antigravity, Claude Code, Cursor, Copilot, etc.)**
> En este proyecto se establece como estándar mandatorio el uso del **idioma español** para el dominio de negocio, entidades, atributos, funciones y métodos.

---

## 1. Regla Principal: Idioma Español para Negocio y Dominio

Todos los agentes de código deben nombrar las entidades, atributos, propiedades, funciones y métodos en **español**:

### A. Entidades y Modelos de Negocio
Las clases que representan entidades, tablas o modelos deben nombrarse en español (en `PascalCase`):
- ✅ **Correcto**: `Usuario`, `Producto`, `Pedido`, `DetallePedido`, `Categoria`, `SesionWhatsApp`, `Cliente`, `Venta`.
- ❌ **Incorrecto**: `User`, `Product`, `Order`, `OrderItem`, `Category`, `WhatsAppSession`, `Customer`, `Sale`.

### B. Atributos, Propiedades y Columnas
Todos los campos y atributos de entidades, DTOs y objetos deben nombrarse en español (en `camelCase` / `snake_case` según aplique):
- ✅ **Correcto**: `nombre`, `apellido`, `correo`, `telefono`, `precioUnitario`, `stockActual`, `total`, `estado`, `fechaCreacion`, `fechaActualizacion`.
- ❌ **Incorrecto**: `firstName`, `email`, `phone`, `unitPrice`, `currentStock`, `totalAmount`, `status`, `createdAt`.

### C. Métodos y Funciones
Las funciones y métodos de lógica de negocio deben nombrarse con verbos o acciones en español (en `camelCase`):
- ✅ **Correcto**: `obtenerPorId()`, `guardarUsuario()`, `actualizarStock()`, `calcularTotal()`, `procesarMensajeWhatsApp()`, `cambiarEstado()`, `listarActivos()`.
- ❌ **Incorrecto**: `getById()`, `saveUser()`, `updateStock()`, `calculateTotal()`, `processWhatsAppMessage()`, `changeStatus()`.

---

## 2. Excepciones Permitidas: Sufijos Técnicos y Arquitectura

Se permite explícitamente el uso de sufijos estándar del framework o patrones arquitectónicos en **inglés o español**:

### A. Capas Arquitectónicas (Controllers, Services, Repositories)
El nombre base de la entidad va en español y el sufijo técnico puede ser en inglés o español:
- `UsuarioController` o `ControladorUsuario` ✅
- `UsuarioRepository` o `RepositorioUsuario` ✅
- `UsuarioService` o `ServicioUsuario` ✅
- `ProductoController`, `ProductoService`, `ProductoRepository` ✅
- `PedidoController`, `PedidoService`, `PedidoRepository` ✅

### B. DTOs, Mappers y Excepciones
- `UsuarioDto`, `UsuarioRequest`, `UsuarioResponse` ✅
- `ProductoMapper`, `PedidoMapper` ✅
- `RecursoNoEncontradoException`, `GlobalExceptionHandler` ✅

### C. Métodos Heredados de Frameworks o Librerías
Los métodos impuestos por librerías externas o interfaces estándar se respetan tal como el framework los define:
- Métodos de `JpaRepository` / `CrudRepository`: `findById()`, `findAll()`, `save()`, `deleteById()` (provistos por Spring Data).
- Getters y Setters generados por Lombok (`getNombre()`, `setTelefono()`).
- Métodos de ciclo de vida o frameworks: `filter()`, `map()`, `execute()`.

---

## 3. Ejemplos de Referencia Rápida

### Ejemplo en Java / Spring Boot:
```java
// ✅ CORRECTO
@Entity
@Table(name = "usuarios")
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;
    private String correo;
    private String telefono;
    private Boolean activo;

    public boolean esUsuarioValido() {
        return Boolean.TRUE.equals(this.activo) && this.correo != null;
    }
}

@Service
public class UsuarioService {
    private final UsuarioRepository usuarioRepository;

    public Usuario obtenerPorId(Long id) {
        return usuarioRepository.findById(id)
            .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado con ID: " + id));
    }

    public Usuario registrarNuevoUsuario(UsuarioRegistroDto dto) {
        // lógica de negocio en español
    }
}

@RestController
@RequestMapping("/api/v1/usuarios")
public class UsuarioController {
    private final UsuarioService usuarioService;

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerPorId(id));
    }
}
```

### Ejemplo en TypeScript / Node / Frontend:
```typescript
// ✅ CORRECTO
export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precioUnitario: number;
  stock: number;
  categoriaId: string;
}

export function calcularTotalConImpuesto(subtotal: number, tasaImpuesto: number): number {
  return subtotal * (1 + tasaImpuesto);
}
```

---

## 4. Instrucción para Agentes
Al generar, refactorizar o revisar cualquier código en este repositorio, valida siempre el cumplimiento de esta convención antes de presentar la solución o escribir los archivos.
