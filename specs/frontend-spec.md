# Especificaciones Frontend - English Reminder

## 1. Arquitectura de Modulos

```
src/
├── app.js                  # Orquestador principal, controlador de estados
├── components/
│   ├── welcome.js          # Formulario de nombre
│   ├── selector.js         # Selector de sesion
│   ├── practice.js         # Vista de practica
│   └── summary.js          # Resumen de sesion
├── data/
│   └── words.js            # 100 palabras predefinidas por categoria
├── utils/
│   ├── storage.js          # Capa de persistencia (localStorage)
│   ├── scheduler.js        # Logica de repeticiones y deudas
│   └── stats.js            # Calculo de estadisticas
```

## 2. Flujo de Estados

```
WELCOME ──→ SELECT_SESSION ──→ PRACTICE ──→ SUMMARY
   ↑              │                │            │
   │              ▼                │            │
   │         (si hay deuda)       │            │
   │              │                │            │
   └──────────────┴────────────────┴────────────┘
```

**Estados:**
- `WELCOME`: Primera vez, usuario ingresa nombre
- `SELECT_SESSION`: Elegir categoria o sesion recomendada
- `PRACTICE`: Ciclo de aprendizaje de palabras
- `SUMMARY`: Estadisticas de la sesion

## 3. Logica de Practica

### Flujo de una palabra
```
1. Determinar si es usuario nuevo o recurrente
   - Nuevo: mostrar palabras basicas de la categoria seleccionada
   - Recurrente: mostrar palabras con mayor urgencia (deudas > pendientes > nuevas)

2. Para cada palabra:
   a. Mostrar palabra en ingles
   b. Usuario escribe significado O presiona "No se"
   c. Mostrar:
      - Traduccion correcta
      - Ejemplo de uso en oracion
   d. Preguntar dificultad: Facil | Intermedia | Dificil
   e. Guardar en historial con fecha y dificultad seleccionada
   f. Avanzar a siguiente palabra

3. Cuando se completan todas las palabras de la sesion → SUMMARY
```

### Pseudocodigo
```
function iniciarPractica(usuario, categoria):
    palabras = obtenerPalabrasParaPractica(usuario, categoria)
    indice = 0

    while indice < palabras.length:
        palabra = palabras[indice]
        mostrarPalabraEnIngles(palabra.text)

        respuesta = esperarRespuesta(usuario)

        mostrarTraduccion(palabra.traduccion, palabra.ejemplo)

        dificultad = await preguntarDificultad()
        guardarRepeticion(usuario, palabra.id, dificultad)

        indice++

    mostrarResumen(usuario)
```

## 4. Base de Palabras Predefinidas

**300 palabras predefinidas en 15 categorias (20 por categoria)**

### Saludos (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Hello | Hola | Hello, how are you? |
| Goodbye | Adios | Goodbye, see you later |
| Good morning | Buenos dias | Good morning, everyone |
| Good night | Buenas noches | Good night, sleep well |
| Hi | Hola | Hi, my name is... |
| Hey | Oye | Hey, what's up? |
| Welcome | Bienvenido | Welcome to the team |
| See you | Hasta luego | See you tomorrow |
| Take care | Cuídate | Take care of yourself |
| Thanks | Gracias | Thanks for your help |
| Please | Por favor | Please, sit down |
| Sorry | Lo siento | Sorry, I'm late |
| Excuse me | Disculpe | Excuse me, where is...? |
| Howdy | Hola (casual) | Howdy, partner! |
| Greetings | Saludos | Greetings, everyone |
| How are you? | Cómo estás? | Hi! How are you? |
| Nice to meet you | Mucho gusto | Nice to meet you, I'm John |
| Have a good day | Que tengas buen dia | Have a good day! |
| Cheers | Salud | Cheers to the new year |
| Peace | Paz | Peace out, everyone |

### Familia (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Mother | Madre | My mother is a teacher |
| Father | Padre | My father works hard |
| Sister | Hermana | I have one sister |
| Brother | Hermano | My brother is older |
| Family | Familia | Family is important |
| Son | Hijo | Their son is five |
| Daughter | Hija | The daughter is smart |
| Grandmother | Abuela | My grandmother cooks well |
| Grandfather | Abuelo | My grandfather tells stories |
| Aunt | Tia | My aunt lives nearby |
| Uncle | Tio | My uncle is a doctor |
| Cousin | Primo | My cousin is visiting |
| Baby | Bebe | The baby is sleeping |
| Parent | Padre/Madre | Every parent worries |
| Child | Hijo/Nino | The child is playing |
| Husband | Esposo | Her husband is kind |
| Wife | Esposa | His wife is a nurse |
| Relationship | Relacion | Family relationship |
| Ancestor | Ancestro | My ancestors came from... |
| Twin | Gemelo | She has a twin sister |

### Comida (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Water | Agua | I drink water every day |
| Bread | Pan | The bread is fresh |
| Rice | Arroz | Rice is a staple food |
| Milk | Leche | I like milk with coffee |
| Egg | Huevo | I ate two eggs |
| Chicken | Pollo | Chicken for dinner |
| Fish | Pescado | Fish is healthy |
| Apple | Manzana | An apple a day |
| Banana | Platano | The banana is yellow |
| Coffee | Cafe | I need coffee in the morning |
| Sugar | Azucar | Less sugar is better |
| Salt | Sal | Pass me the salt |
| Cheese | Queso | I love cheese |
| Soup | Sopa | The soup is hot |
| Meat | Carne | I don't eat red meat |
| Vegetables | Verduras | Eat your vegetables |
| Fruit | Fruta | Fruit is sweet |
| Breakfast | Desayuno | What's for breakfast? |
| Lunch | Almuerzo | Lunch is at noon |
| Dinner | Cena | Dinner is ready |

### Trabajo (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Office | Oficina | I work in an office |
| Meeting | Reunion | The meeting is at 3 |
| Email | Correo | Send me an email |
| Boss | Jefe | My boss is fair |
| Team | Equipo | We work as a team |
| Project | Proyecto | The project is due Friday |
| Deadline | Fecha limite | The deadline is tomorrow |
| Salary | Salario | When is payday? |
| Interview | Entrevista | My interview went well |
| Resume | Curriculum | Update your resume |
| Computer | Computadora | The computer is slow |
| Phone | Telefono | Answer the phone |
| Schedule | Horario | Check the schedule |
| Task | Tarea | Complete this task |
| Report | Reporte | The report is ready |
| Client | Cliente | The client called |
| Salary | Sueldo | Good salary |
| Work | Trabajo | Hard work pays off |
| Job | Empleo | I need a job |
| Career | Carrera | Choose your career wisely |

### Tiempo (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Today | Hoy | Today is Monday |
| Tomorrow | Manana | See you tomorrow |
| Yesterday | Ayer | Yesterday was fun |
| Morning | Manana | Good morning |
| Afternoon | Tarde | In the afternoon |
| Night | Noche | Good night |
| Week | Semana | This week is busy |
| Month | Mes | Next month I'll travel |
| Year | Anio | This year is special |
| Hour | Hora | One more hour to go |
| Minute | Minuto | Wait a minute |
| Second | Segundo | Just a second |
| Time | Tiempo | Time flies fast |
| Now | Ahora | I'm busy now |
| Later | Despues | Let's talk later |
| Early | Temprano | I wake up early |
| Late | Tarde | Don't be late |
| Always | Siempre | I always exercise |
| Never | Nunca | I never eat junk food |
| Sometimes | A veces | Sometimes I walk |

### Casa (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| House | Casa | This is my house |
| Room | Cuarto | The room is big |
| Door | Puerta | Please close the door |
| Window | Ventana | Open the window |
| Bed | Cama | The bed is comfortable |
| Chair | Silla | Sit on the chair |
| Table | Mesa | Put it on the table |
| Kitchen | Cocina | I cook in the kitchen |
| Bathroom | Bano | The bathroom is clean |
| Garden | Jardin | The garden has flowers |
| Floor | Piso | The floor is wooden |
| Wall | Pared | The wall is white |
| Roof | Techo | The roof needs repair |
| Key | Llave | Where is my key? |
| Lock | Cerradura | The lock is broken |
| Light | Luz | Turn on the light |
| Carpet | Alfombra | The carpet is soft |
| Curtain | Cortina | Close the curtain |
| Mirror | Espejo | Look in the mirror |
| Shelf | Estante | Put the books on the shelf |

### Cuerpo (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Head | Cabeza | My head hurts |
| Face | Cara | Wash your face |
| Eye | Ojo | Close your eye |
| Ear | Oreja | I hear with my ear |
| Nose | Nariz | My nose is runny |
| Mouth | Boca | Open your mouth |
| Hand | Mano | Give me your hand |
| Arm | Brazo | My arm is sore |
| Leg | Pierna | My leg is tired |
| Foot | Pie | My foot is asleep |
| Hair | Cabello | Your hair looks nice |
| Tooth | Diente | Brush your teeth |
| Finger | Dedo | I cut my finger |
| Back | Espalda | My back hurts |
| Chest | Pecho | Pain in my chest |
| Stomach | Estomago | My stomach is full |
| Shoulder | Hombro | Carry it on your shoulder |
| Knee | Rodilla | I hurt my knee |
| Heart | Corazon | My heart beats fast |
| Blood | Sangre | Blood type O |

### Ropa (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Shirt | Camisa | This shirt is blue |
| Pants | Pantalones | I need new pants |
| Shoes | Zapatos | These shoes are comfortable |
| Dress | Vestido | She wears a pretty dress |
| Jacket | Chaqueta | Wear a jacket today |
| Hat | Sombrero | The hat is too big |
| Socks | Calcetines | I need clean socks |
| Coat | Abrigo | Put on your coat |
| Scarf | Bufanda | The scarf is warm |
| Gloves | Guantes | Wear your gloves |
| Boots | Botas | These boots are nice |
| Shorts | Pantalones cortos | I wear shorts in summer |
| Sweater | Sueter | The sweater is soft |
| Uniform | Uniforme | Wear your uniform |
| Pajamas | Pijama | Change into pajamas |
| Belt | Cinturon | My belt is too tight |
| Tie | Corbata | He wears a tie |
| Skirt | Falda | The skirt is pretty |
| Sandals | Sandalias | I wear sandals in summer |

### Transporte (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Car | Carro | I drive my car to work |
| Bus | Autobus | Take the bus to school |
| Train | Tren | The train is fast |
| Airplane | Avion | The airplane is big |
| Bicycle | Bicicleta | I ride my bicycle |
| Motorcycle | Moto | He has a motorcycle |
| Taxi | Taxi | Call me a taxi |
| Truck | Camion | The truck is loaded |
| Boat | Barco | The boat sails on water |
| Subway | Metro | Take the subway downtown |
| Ticket | Boleto | Buy a ticket |
| Station | Estacion | The station is far |
| Airport | Aeropuerto | We go to the airport |
| Road | Carretera | The road is long |
| Street | Calle | Walk down the street |
| Highway | Autopista | The highway is busy |
| Gas | Gasolina | I need to get gas |
| Engine | Motor | The engine is loud |
| Wheel | Rueda | The wheel is flat |
| Brake | Freno | The brakes need repair |

### Naturaleza (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Tree | Arbol | The tree is tall |
| Flower | Flor | The flower is beautiful |
| River | Rio | The river is cold |
| Mountain | Montana | The mountain is high |
| Sun | Sol | The sun is shining |
| Moon | Luna | The moon is bright |
| Star | Estrella | Look at the stars |
| Cloud | Nube | The cloud is white |
| Rain | Lluvia | I love the rain |
| Wind | Viento | The wind is strong |
| Forest | Bosque | Walk through the forest |
| Beach | Playa | The beach is sandy |
| Ocean | Oceano | The ocean is deep |
| Animal | Animal | The animal is wild |
| Bird | Pajaro | The bird can fly |
| Fish | Pez | The fish swims |
| Dog | Perro | The dog is friendly |
| Cat | Gato | The cat is sleeping |
| Horse | Caballo | The horse runs fast |
| Cow | Vaca | The cow gives milk |

### Salud (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Doctor | Doctor | See the doctor |
| Hospital | Hospital | Go to the hospital |
| Medicine | Medicina | Take your medicine |
| Headache | Dolor de cabeza | I have a headache |
| Fever | Fiebre | She has a fever |
| cough | Tos | I can't stop coughing |
| Pain | Dolor | There is pain here |
| Tired | Cansado | I feel tired |
| Healthy | Saludable | Stay healthy |
| Sick | Enfermo | He is sick |
| Pharmacy | Farmacia | Buy medicine at the pharmacy |
| Appointment | Cita | I have an appointment |
| Exercise | Ejercicio | Exercise every day |
| Diet | Dieta | Follow a healthy diet |
| Sleep | Dormir | I need more sleep |
| Stress | Estres | Reduce your stress |
| Allergy | Alergia | I have an allergy |
| Blood | Sangre | Blood test results |
| Vaccine | Vacuna | Get your vaccine |
| Recovery | Recuperacion | The recovery is slow |

### Emociones (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Happy | Feliz | I am happy today |
| Sad | Triste | She looks sad |
| Angry | Enojado | Don't be angry |
| Scared | Asustado | The child is scared |
| Surprised | Sorprendido | I'm surprised! |
| Tired | Cansado | I'm so tired |
| Excited | Emocionado | I'm excited about this |
| Nervous | Nervioso | I'm nervous about the test |
| Calm | Tranquilo | Stay calm |
| Proud | Orgulloso | I'm proud of you |
| Lonely | Solo | I feel lonely |
| Grateful | Agradecido | I'm grateful for this |
| Confused | Confundido | I'm confused |
| Bored | Aburrido | I'm bored |
| Anxious | Ansioso | I feel anxious |
| Confidence | Confianza | I have confidence |
| Shy | Timido | The child is shy |
| Brave | Valiente | Be brave |
| Jealous | Celoso | Don't be jealous |
| Relaxed | Relajado | I feel relaxed |

### Tecnologia (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Computer | Computadora | Use the computer |
| Phone | Telefono | Answer the phone |
| Internet | Internet | The internet is slow |
| Email | Correo | Check your email |
| Website | Sitio web | Visit the website |
| Password | Contrasena | Enter your password |
| Download | Descargar | Download the file |
| Upload | Subir | Upload your photo |
| Screen | Pantalla | Look at the screen |
| Keyboard | Teclado | Type on the keyboard |
| Mouse | Mouse | Click with the mouse |
| Printer | Impresora | Print the document |
| Software | Software | Install the software |
| App | Aplicacion | Use the app |
| Data | Datos | Save your data |
| Message | Mensaje | Send a message |
| Search | Buscar | Search online |
| Click | Clic | Click here |
| Video | Video | Watch the video |
| Battery | Bateria | The battery is low |

### Compras (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| Store | Tienda | Go to the store |
| Price | Precio | What's the price? |
| Money | Dinero | I need money |
| Cash | Efectivo | Pay with cash |
| Credit | Credito | Use credit card |
| Sale | Venta | The item is on sale |
| Discount | Descuento | The discount is 20% |
| Receipt | Recibo | Keep the receipt |
| Bag | Bolsa | Put it in a bag |
| Size | Talla | What size do you wear? |
| Cheap | Barato | This is cheap |
| Expensive | Caro | That's expensive |
| Buy | Comprar | I want to buy this |
| Sell | Vender | They sell clothes |
| Pay | Pagar | I'll pay now |
| Change | Cambio | Give me the change |
| Mall | Centro comercial | Let's go to the mall |
| Market | Mercado | The market is fresh |
| Customer | Cliente | The customer is happy |

### Educacion (20)
| Ingles | Español | Ejemplo |
|--------|---------|---------|
| School | Escuela | I go to school |
| Teacher | Maestro | The teacher is kind |
| Student | Estudiante | She is a student |
| Class | Clase | The class is interesting |
| Book | Libro | Read the book |
| Homework | Tarea | Do your homework |
| Exam | Examen | The exam is tomorrow |
| Grade | Calificacion | I got a good grade |
| Study | Estudiar | I need to study |
| Learn | Aprender | I want to learn English |
| University | Universidad | She goes to university |
| Library | Biblioteca | Go to the library |
| Pen | Lapiz | Write with a pen |
| Paper | Papel | I need paper |
| Dictionary | Diccionario | Look it up in the dictionary |
| Course | Curso | Take the course |
| Diploma | Diploma | I received my diploma |
| Knowledge | Conocimiento | Knowledge is power |
| Research | Investigacion | Do more research |
| Graduate | Graduarse | I will graduate soon |

## 5. Sistema de Dificultad

### Reglas de Repeticion
```
Facil      → Repetir en 14 dias
Intermedia → Repetir en 2 sesiones
Dificil    → Repetir en la siguiente sesion
```

### Logica de Cola
```
function obtenerPalabrasParaPractica(usuario, categoria):
    palabrasHoy = []
    
    // 1. Palabras con deuda (urgentes)
    for palabra in usuario.historial:
        if palabra.proximaRepeticion <= hoy:
            palabrasHoy.push(palabra)
    
    // 2. Palabras nuevas sin practicar (max 10)
    palabrasNuevas = palabras.filter(not in usuario.historial).slice(0, 10)
    palabrasHoy.extend(palabrasNuevas)
    
    // 3. Completar a 15 si hay espacio
    while palabrasHoy.length < 15:
        palabra = palabra.randomFrom(usuario.historial, not in palabrasHoy)
        if palabra exists:
            palabrasHoy.push(palabra)
        else:
            break
    
    return shuffle(palabrasHoy)
```

## 6. Manejo de Deudas

### Reglas
- Si no practica un dia → suma 1 deuda
- Maximo 5 deudas acumuladas
- Puede pagar multiples sesiones en un dia
- Las deudas se pagan primero en la sesion

### Pseudocodigo
```
function calcularDeudas(usuario):
    diasDesdeUltimaPractica = hoy - usuario.ultimaPractica
    deudasNuevas = min(diasDesdeUltimaPractica, 5 - usuario.deudasActuales)
    usuario.deudasActuales += deudasNuevas
    return usuario

function pagarDeudas(usuario):
    sesionesNecesarias = usuario.deudasActuales
    usuario.deudasActuales = 0
    return sesionesNecesarias

// En la vista de SELECT_SESSION:
function mostrarSesionesDisponibles(usuario):
    calcularDeudas(usuario)
    
    opciones = []
    
    if usuario.deudasActuales > 0:
        opciones.push({
            tipo: 'deuda',
            cantidad: usuario.deudasActuales,
            etiqueta: `Pagar ${usuario.deudasActuales} deuda(s)`
        })
    
    opciones.push({
        tipo: 'normal',
        etiqueta: 'Practicar sesion normal'
    })
    
    return opciones
```

## 7. Estadisticas

### Estructura
```javascript
stats = {
    palabrasTotales: 0,      // Total de palabras aprendidas
    rachaActual: 0,          // Dias consecutivos practicando
    mayorRacha: 0,           // Mejor racha historica
    ultimaPractica: null,    // Fecha de ultima sesion (ISO string)
    sesionesTotales: 0       // Numero total de sesiones completadas
}
```

### Calculo de Racha
```
function actualizarRacha(usuario):
    hoy = new Date().toDateString()
    ultimaPractica = new Date(usuario.stats.ultimaPractica).toDateString()
    
    if ultimaPractica == hoy:
        // Ya practico hoy, no cambiar racha
        return
    
    diasDesdeUltimaPractica = (hoy - ultimaPractica) / (1000*60*60*24)
    
    if diasDesdeUltimaPractica == 1:
        // Dia consecutivo
        usuario.stats.rachaActual++
    else if diasDesdeUltimaPractica > 1:
        // Rota la racha
        usuario.stats.rachaActual = 1
    
    // Actualizar mayor racha
    if usuario.stats.rachaActual > usuario.stats.mayorRacha:
        usuario.stats.mayorRacha = usuario.stats.rachaActual
    
    usuario.stats.ultimaPractica = new Date().toISOString()
```

### Persistencia
```
// Todas las estadisticas se guardan en localStorage bajo la clave:
// 'englishReminder_stats'

// Estructura del usuario en localStorage:
usuario = {
    nombre: "Juan",
    stats: { ... },
    historial: [
        {
            palabraId: 1,
            categoria: "saludos",
            dificultad: "facil",
            fecha: "2026-08-21",
            proximaRepeticion: "2026-09-04"
        }
    ],
    deudasActuales: 0,
    primeraVez: false
}
```
