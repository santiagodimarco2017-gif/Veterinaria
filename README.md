# Dosis Vet

App Android para la clínica diaria de perros y gatos. Funciona sin internet y
reúne cinco herramientas, con una barra inferior para pasar de una a otra:

- 💊 **Dosis**: calculadora de dosis (detalle abajo).
- 💧 **Infusión**: infusiones continuas de uno o varios fármacos (por ejemplo
  FLK), mezclados en una bolsa/jeringa o cada uno aparte, con bomba o a
  goteo (macro 20 / micro 60). Indica los ml a cargar de cada frasco, el
  diluyente, la duración, los ml/kg/h de fluido y las gotas por minuto.
- 🧮 **Cálculos**:
  - *Fluidoterapia* (2024 AAHA Fluid Therapy Guidelines): resucitación con
    bolos (gato 5–10, perro 15–20 ml/kg en 15 min), rehidratación (peso ×
    % deshidratación, Tabla 3) en 12–24 h + pérdidas, mantenimiento con las
    tres fórmulas de la Tabla 9 (y factor pediátrico), suplementación de
    potasio (Tabla 11), fluidos en anestesia (perro 5, gato 3–5 ml/kg/h,
    bolo de 5 ml/kg por hipotensión, control a 20 ml/kg) y subcutáneos
    (20–30 ml/kg). ml/h, ml/kg/h y gotas/min.
  - *Transfusión*: volumen = peso × volemia × (Hto deseado − Hto actual) /
    Hto donante (volemia perro 90, gato 60 ml/kg), con fase de prueba,
    velocidad (máx. 10 ml/kg/h o 4 en cardiópatas), tiempo y goteo.
  - *Nutrición* (apuntes de la Cátedra de Nutrición Animal 2024): RER =
    70 × PC^0,75, RED = RER × factor de corrección según especie y estado
    fisiológico (incluye lactancia por número de crías y, en gatas, por
    semana), y ración en g/día desde el análisis garantizado (HdC = 100 −
    PB − EE − FB − humedad − cenizas; Atwater modificado 3,5/8,5/3,5 o
    Atwater 4/9/4) o desde el contenido calórico declarado; conversión a
    base de materia seca y ración en latas/sobres.
- 📋 **Fichas**: historia clínica (pacientes, tutores, consultas, examen,
  diagnóstico, tratamiento, recordatorios, PDF y resumen por WhatsApp).
  Basada en la app [Fichas](https://github.com/santiagodimarco2017-gif/Fichas).
- 🩺 **Anestesia**: ficha anestésica intraoperatoria con exportación a PDF.

Desde una consulta, "Calcular dosis" y "Ficha anestésica" abren esas
secciones con la especie, el peso y los datos del paciente ya cargados.

### Calculadora de dosis

Los antibióticos siguen a Doti FJ, *Uso práctico de los antibióticos en la
clínica de pequeños animales* (Inter-Médica, 2009): posología por especie e
indicación de cada prospecto, régimen convencional (Tabla 4.5), interferencia
del alimento (4.3), precauciones (4.4) y clase de riesgo en gestación.
Cada indicación muestra su fuente: **Doti**, «Protocolo propio» (vademécum /
protocolo propio) o sin etiqueta (listado inicial).

- Elegís especie y peso, el fármaco y la indicación.
- Cargás la presentación: líquido (`X mg en Y ml`, `UI/ml` o `%`) o comprimido (`mg por comprimido`).
- Te devuelve la dosis total, los **ml a administrar** o los **comprimidos** (redondeado a ¼), con advertencias de rango y dosis máximas.
- Para infusiones continuas calcula ml/h y cómo preparar la jeringa o bolsa.
- Incluye "Cálculo libre" para cualquier fármaco que no esté en la lista.

## Antibióticos por patología

Pestaña **🦠 Patologías**: tratamiento antibiótico sugerido para 30 patologías
(20 de perro y 10 de gato), según Doti FJ, *Uso práctico de los antibióticos en la
clínica de pequeños animales* (Inter-Médica, 2009), cap. 2. Se busca por patología o
por antibiótico y se filtra por aparato. Cada fila muestra dosis, frecuencia, vía,
dosis alta/baja, eficacia (MB/B/M) y duración; las combinaciones muestran cada
fármaco por separado. **🧮 Calcular** abre la calculadora de Dosis con esa dosis ya
cargada para obtener ml o comprimidos según el peso. Los datos están en
`patologias.js`; las dudas del escaneo están marcadas con ⚠.

## Mis fármacos y dosis

En la pestaña Dosis podés sumar lo que no está cargado:

- **➕ Agregar fármaco** (arriba de la lista): nombre, grupo, concentración habitual opcional y su primera dosis (indicación, especie, dosis mín.–máx., unidad, frecuencia, vía, nota; con unidades por día también las tomas diarias). Aparece con la etiqueta *Mío*.
- **➕ Agregar dosis** (dentro de cualquier fármaco, también los de la app): suma una indicación propia, marcada *Mía*.
- Las dosis y fármacos propios se pueden **editar** y **borrar**; los de la app no se modifican.
- Se guardan en el teléfono (`uv.custom`) y van incluidos en la copia de seguridad de Fichas.

## Descargar el APK

Cada push compila el APK con GitHub Actions y lo publica en **Releases** (`DosisVet.apk`).
Abrí la página de Releases desde el celular, descargá el archivo e instalalo.

## Internación

Pestaña **🏥 Internados**: pizarra con todos los internados (rojo = tareas
atrasadas, ámbar = para ahora). En la hoja de cada paciente se cargan
tratamientos con horario (fármaco, dosis, vía, cada cuántas horas, desde
cuándo y cuántos días); la app genera las tareas para tildar como hechas u
omitidas y programa **avisos en el celular** para cada dosis (se reprograman
al reiniciar). También se registran controles (T°, FC, FR, mucosas, dolor,
alimentación, orina, heces). Al dar el alta, el resumen y la hoja en PDF
quedan en la historia clínica.

## Indicaciones al alta

Desde la consulta (o al dar el alta de una internación): lista de
medicación para la casa precargada con las dosis calculadas, las
prescripciones y los tratamientos de internación, en lenguaje para el tutor
(cuánto dar, vía, cada cuánto, cuántos días). Incluye cuidados, próximo
control y pautas de alarma. Se entrega en PDF o por WhatsApp y queda en la
historia clínica.

## Registro en la historia clínica y Google Drive

- En Dosis, Infusión, Cálculos y Anestesia, el botón **📋 Guardar en historia
  clínica** guarda el resultado en la consulta del paciente (la consulta desde
  la que se entró, o la de hoy del paciente elegido). La ficha anestésica se
  guarda con su PDF adjunto.
- Cada consulta muestra esos registros en **🧾 Registros de cálculos y
  procedimientos** y los incluye en el PDF.
- **☁️ Guardar en Google Drive** (en la consulta, en el paciente y en Ajustes)
  arma el PDF (consulta o historia completa), el respaldo JSON y los PDF
  adjuntos, y abre "Guardar en Drive" para elegir la carpeta. El JSON se puede
  volver a importar desde Ajustes.

## Datos y copia de seguridad

Todo se guarda solo en el celular. En **Fichas → ⚙️ Ajustes → Copia de
seguridad** se exporta un `.json` (a Descargas) con todos los pacientes,
consultas y la ficha anestésica en curso, y se puede importar en otro
celular o después de reinstalar.

## Estructura

- `app/src/main/assets/drugs.js`: base de datos de fármacos y dosis (editable).
- `app/src/main/assets/app.js`: lógica de cálculo e interfaz.
- `app/src/main/assets/fichas/`: historia clínica (`css/tailwind.css` es
  Tailwind precompilado para funcionar sin internet).
- `app/src/main/assets/anestesia.html`: ficha anestésica.
- `app/src/main/assets/nav.js` y `apk.js`: barra inferior y puente con Android.
- `app/src/main/java/.../MainActivity.java`: contenedor WebView (sirve los
  assets bajo `https://appassets.androidplatform.net/`, guarda archivos en
  Descargas, selector de archivos y calendario del celular).

> Herramienta de apoyo: verificar siempre las dosis con criterio clínico.

## Clave de firma (opcional, recomendado)

Para que cada APK nuevo se instale como actualización sin desinstalar el anterior,
cargá en *Settings → Secrets and variables → Actions* del repo:

- `KEYSTORE_BASE64`: el keystore codificado en base64.
- `KEYSTORE_PASSWORD`: su contraseña.

Sin esos secrets el APK se firma con una clave de depuración.
