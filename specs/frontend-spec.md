# Especificaciones Frontend - English Reminder

## 1. Arquitectura de Módulos (Actualizada)

```
src/
├── app.js                  # Orquestador principal, controlador de estados
├── components/
│   ├── welcome.js          # Formulario de nombre
│   ├── selector.js         # Selector de sesion
│   ├── practice.js         # Vista de practica
│   └── summary.js          # Resumen de sesion
├── data/
│   └── words.js            # 300 palabras predefinidas por categoria
├── utils/
│   ├── storage.js          # Capa de persistencia (localStorage)
│   ├── scheduler.js        # Logica de repeticiones y deudas
│   └── stats.js            # Calculo de estadisticas
```

**Nota:** La lógica de práctica ya no incluye sistema de puntuación (scoring removido).

---

## 2. Flujo de Estados (Actualizado)

```
WELCOME ──→ SELECT_SESSION ──→ PRACTICE ──→ SUMMARY
```

**Estados:**
- `WELCOME`: Primera vez, usuario ingresa nombre
- `SELECT_SESSION`: Elegir categoria o sesion recomendada
- `PRACTICE`: Ciclo de aprendizaje de palabras
- `SUMMARY`: Estadisticas de la sesion

**Nota:** No hay estado "correct/incorrect" en practice.

---

## 3. Logica de Practica (NUEVA - Sin Puntuación)

### Flujo de una palabra:

1. Determinar si es usuario nuevo o recurrente
2. Mostrar palabra en inglés
3. Usuario intenta recordar/recordar significado (sin presionar "correct/ wrong")
4. Mostrar traducción + ejemplo de uso en inglés (para exposición)
5. OPCIONAL: Usuario califica dificultad SIN guardar score en base de datos
   - Si califica: solo para referencia visual UI, no afecta storage
6. Avanzar a siguiente palabra
7. Cuando se completan todas → SUMMARY

### Pseudocódigo actualizado que NO incluye guardar dificultad/correctas:

```
function iniciarPractica(usuario, categoria):
    palabras = obtenerPalabrasParaPractica(usuario, categoria)
    indice = 0

    while indice < palabras.length:
        palabra = palabras[indice]
        mostrarPalabraEnIngles(palabra.text)

        respuesta = esperarRespuesta(usuario)

        mostrarTraduccion(palabra.traduccion, palabra.ejemplo)

        indice++

    mostrarResumen(usuario)
```

---

## 4. Base de Palabras Predefinidas

**300 palabras predefinidas en 15 categorias (20 por categoria)** - Estas palabras son la fuente para palabras "nuevas" en cada sesión.

_(Listado de categorías: Saludos, Familia, Comida, Trabajo, Tiempo, Casa, Cuerpo, Ropa, Transporte, Naturaleza, Salud, Emociones, Tecnologia, Compras, Educacion - mismas tablas que la versión anterior)_

**Nota:** Estas son las palabras fuente; la sesión selecciona de ellas según el algoritmo de mezcla.

---

## 5. Algoritmo de Selección de Palabras (New)

### selectWordsForSession function description:

```
function selectWordsForSession(usuario, categoria, mixerConfig):
    - mixerConfig: valor 0.0 - 1.0 que controla el ratio new vs review
      - 0.0 = solo palabras de deuda/urgencia
      - 1.0 = solo palabras nuevas
      - 0.5 = mezcla equilibrada
```

### Los 3 escenarios explicados:

1. **Solo deuda (mixer bajo):** Las palabras con deuda (urgentes) aparecen primero. Si el usuario no ha practicado hace mucho, estas son las que más aparecen.

2. **Solo nuevas (mixer alto):** Palabras que el usuario nunca ha visto o llevan mucho tiempo sin aparecer. El slider controla cuántas de estas vs. deudas aparecen.

3. **Mezcla equilibrada (mixer medio):** Combina ambas fuentes para una sesión variada.

### Cómo el mixer slider controla new vs review:

- El slider va de 0 a 1
- Calcula `newCount = Math.floor(10 * mixerValue)` (máx 10 palabras nuevas)
- `reviewCount = 10 - newCount` (palabras de deuda/urgencia)
- Si hay menos de `reviewCount` palabras deudas, se completan con nuevas

---

## 6. Resumen de Sesión (Actualizado)

**Ya no muestra:** "⭐ X Fáciles, ⭐⭐ Y Intermedias, ⭐⭐⭐ Z Difíciles"

**Muestra:**
- "10 palabras practicadas"
- "Veces que aparecieron palabras" o similar (conteo de apparitions/frecuency)
- No hay desglose por dificultad basado en respuestas

**Estructura del resumen:**
```
Palabras practicadas: 10
Veces mostradas: [conteo global]
Mejor racha: [dias consecutivos]
```

**Ya no se guarda dificultad** en el historial de palabra para el resumen; el historial solo guarda fecha de aparición.