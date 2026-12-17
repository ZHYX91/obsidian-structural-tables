# Structural Tables

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Tiếng Việt](README.vi.md) · [العربية](README.ar.md)

Añade celdas combinadas, varias filas de encabezados, encabezados de fila y tablas sin encabezados a Markdown. Abrir o leer una tabla nunca reescribe el Markdown de la nota.

Aquí tienes las operaciones habituales y las precauciones principales. Para los casos menos comunes, consulta las guías en [inglés](../../README.md) o [chino simplificado](README.zh-CN.md).

[Instalación](#st-installation) · [Uso](#st-usage)

Ejemplos y detalles de formato · [English](../compatibility.md#table-exchange) · [简体中文](../compatibility.zh-CN.md#table-exchange)

## Crea tu primera tabla

1. Coloca el cursor en una línea vacía de la nota, sin seleccionar texto. Ejecuta **Insertar tabla estructural** desde la paleta de comandos para insertar una tabla de ejemplo.
2. En la vista previa en vivo, saca el cursor de la tabla o cambia a la vista de lectura para ver las celdas combinadas.
3. En la vista previa en vivo, haz clic en una celda o tócala dos veces en una pantalla táctil. Escribe un valor. Pulsa Intro para guardar o Escape para cancelar.

## Capturas de pantalla

### Tabla de tres líneas en vista de lectura

Muestra encabezados agrupados y celdas combinadas sin dibujar un borde completo alrededor de cada celda.

![Tabla de tres líneas con celdas combinadas en vista de lectura](../assets/structural-tables-reading-view-en.png)

### Edición en vista previa

Haz clic en una celda en el escritorio o tócala dos veces en una pantalla táctil para editarla.

![Edición de celdas en vista previa](../assets/structural-tables-live-preview-en.png)

### Ajustes de apariencia

![Ajustes de apariencia de Structural Tables](../assets/structural-tables-settings-en.png)

La imagen de apariencia muestra los componentes reales de ajustes y tabla en un navegador de pruebas; no es una captura de Obsidian.

<!-- section: features -->
## Funciones

- Conversión entre tablas Markdown y HTML con vista previa y avisos sobre contenido o estilos que no se pueden conservar.

- Escribe `<` para combinar con la columna anterior del código fuente o `^` para combinar con la celda superior.
- Usa `||` sin espacios en la fila separadora para marcar las columnas que actúan como encabezados de fila.
- Muestra las combinaciones tanto en vista de lectura como en la vista previa.
- Añade, mueve y elimina filas o columnas, y transpone toda la tabla.
- Copia como HTML, GFM normal, TSV o CSV. En el escritorio, exporta la tabla como PNG.
- Pega tablas HTML compatibles desde navegadores y hojas de cálculo.
- Convierte una tabla en una Base de Obsidian tras revisar la vista previa.
- Evita modificar datos ocultos o no seleccionados, salvo que elijas expresamente borrar contenido.

<!-- section: requirements-and-compatibility -->
## Requisitos y compatibilidad

Requiere Obsidian 1.12.7 o posterior. Compatible con escritorio y Android. Para convertir a Base debes activar el plugin integrado Bases.

`<`, `^` y `||` son extensiones de sintaxis; otros editores Markdown pueden mostrar las combinaciones de forma distinta. Para usar Advanced Tables, abre «Editar código fuente de la tabla» y revisa los datos después de ordenar con otras herramientas.

### Sobre la compatibilidad de las tablas: una explicación y una disculpa

<details>
<summary>Leer la nota del autor</summary>

*2026-10-31*

Como [Number Suite](https://github.com/ZHYX91/obsidian-number-suite/blob/main/docs/i18n/README.es.md), Structural Tables nació como una pequeña herramienta para mis necesidades particulares al trabajar con artículos científicos en Obsidian. Solo utilizaba unas pocas funciones de LaTeX y pensé que podía sustituirlas ampliando un poco Markdown. Al principio me centré en mi caso de uso, sin considerar suficientemente a otros usuarios ni la compatibilidad de sus notas con otros editores Markdown.

La sintaxis original para tablas sin encabezados de columna y con encabezados de fila no respeta la estructura de tablas GFM. Por eso, algunos editores no pueden reconocer o mostrar esas tablas correctamente. Fue un descuido de diseño por mi parte. Siento los inconvenientes ocasionados al leer, compartir o trasladar notas.

Para remediarlo, el complemento permite convertir tablas entre Markdown y HTML. Al pasar a HTML se conservan los encabezados complejos y las celdas combinadas; las tablas HTML compatibles pueden convertirse de nuevo a Markdown. Se usa GFM normal cuando basta, y las extensiones existentes solo cuando hacen falta. Antes de reemplazar la tabla puedes revisar el código y las posibles diferencias de contenido o formato.

</details>

<a id="st-installation"></a>

<!-- section: installation -->
## Instalación

En Obsidian, abre «Ajustes → Complementos comunitarios → Buscar», busca Structural Tables, instálalo y actívalo.

Para la instalación manual, extrae `structural-tables-<version>.zip` en `Vault/.obsidian/plugins/`, recarga Obsidian y activa el complemento.

[GitHub Releases](https://github.com/ZHYX91/obsidian-structural-tables/releases/latest).

**Actualización manual:** En la carpeta existente del complemento, sustituye solo `main.js`, `manifest.json` y `styles.css` por archivos de la misma versión. Conserva `data.json` para mantener la configuración.

<a id="st-usage"></a>

<!-- section: usage -->
## Uso

```markdown
| Región | Ventas | < |
| Trimestre | Q1 | Q2 |
| --- || --- | --- |
| Norte | 10 | 12 |
| ^ | 8 | 11 |
```

`<` combina con la columna anterior del texto fuente; `^` combina hacia arriba. El `||` de la fila separadora marca el límite de encabezados de fila sin añadir otra columna.

Si una tabla no se ve bien, usa **Validar las tablas estructurales de la nota actual**. El comando muestra los problemas de sintaxis sin modificar Markdown.

Haz clic en una celda en Vista previa. Enter guarda y avanza; Mayús+Enter inserta un salto de línea; Escape cancela. Arrastra un controlador para mover filas o columnas.

Termina de editar la celda y amplía la selección con Mayús y las flechas. De forma predeterminada, `Delete` (Supr) o `Backspace` (Retroceso) borra el contenido y conserva las filas, las columnas, los encabezados y las celdas combinadas. Para eliminar filas, columnas o toda la tabla, usa la opción correspondiente del menú contextual. Basta con deshacer una vez.

**Teclas de borrado** — Borrar solo el contenido · Eliminar la tabla al seleccionar todo · Eliminar filas, columnas o tablas completas

«**Transponer toda la tabla (intercambiar filas y columnas)**» intercambia las filas y columnas de toda la tabla, aunque solo hayas seleccionado algunas celdas. Si debe cambiar la alineación de las columnas o la sintaxis Markdown, revisa la confirmación. Puedes recuperar la tabla original con una sola acción de deshacer.

### Tablas Markdown normales

Las tablas GFM normales utilizan por defecto el editor nativo de Obsidian. Activa «Editar también tablas normales con este complemento» para usar los controles de este plugin. Si una fila tiene más celdas en el código fuente que el encabezado, puede haber datos ocultos. Usa «Editar código fuente de la tabla» para resolverlos antes de editarla con estos controles.

### Fórmulas y saltos de línea

Mayús+Enter inserta un salto visual de línea que se guarda mediante `<br>` cuando es compatible. Un `|` sin escapar dentro de una fórmula puede confundirse con un separador de la tabla. En ese caso, se conserva el borrador y no se guarda. Según su significado, usa los comandos TeX `\lvert`, `\rvert` o `\mid`.

### Pegado y copia

Para pegar celdas copiadas o cortadas, selecciona un rango con las mismas combinaciones o una sola celda inicial sin combinar. Si eliges una celda, la tabla puede crecer. Si una combinación se extiende fuera del destino, se cancela el pegado. Puedes deshacerlo en un solo paso. En móvil, la estructura copiada se pierde al cambiar el contenido del portapapeles o al reiniciar el complemento u Obsidian.

Las tablas HTML solo se convierten cuando es posible conservar su estructura de forma segura. Si no se pueden conservar ciertos formatos, se puede usar todo el texto sin formato del portapapeles o dejar que Obsidian gestione el pegado. El texto simple no conserva combinaciones ni estilos. Revisa en la aplicación de destino cualquier conversión a GFM ordinario.

### Convertir a GFM simple

Haz clic derecho en la tabla y elige «Convertir a tabla GFM simple…». En el editor también puedes colocar el cursor en el código de la tabla y ejecutar el comando de conversión a GFM simple.

GFM solo admite una fila de encabezados y ninguna celda combinada. La vista previa repite los valores combinados y agrupa los encabezados. Si las etiquetas están en un lateral, prueba a intercambiar filas y columnas.

Copia el resultado para conservar el original. Solo reemplazar la tabla en el editor modifica la nota; puedes deshacerlo en un paso. En la vista de lectura solo puedes copiar.

### Límites de PNG y recuperación de Base

En escritorio puedes previsualizar, copiar o guardar un PNG de la tabla completa. Los cambios de celda sin guardar no aparecen en la imagen. La exportación de PNG no está disponible en móvil.

Guarda la nota y saca la tabla de listas o citas. Los encabezados pasan a ser propiedades. Separa las celdas de datos combinadas antes de convertir a Base. Restaurar la tabla conserva las notas de registro creadas. Después, sitúa el cursor dentro del bloque Base y ejecuta **Crear un registro para la Base actual** para añadir un registro vacío.

El PNG tiene un límite de 8192 píxeles por lado y 16 megapíxeles en total. Si no cabe toda la tabla, no se crea una imagen recortada. Al convertir a Base se crean notas de registro y un archivo `_promotion.json`. Restaurar la tabla original no incorpora cambios posteriores de Base ni elimina las notas creadas.

### Convertir tablas entre Markdown y HTML

Coloca el cursor en una tabla Markdown y ejecuta **Convertir tabla Markdown actual a HTML…**. Para volver, coloca el cursor en un bloque `<table>…</table>` completo e independiente dentro del editor de código Markdown y ejecuta **Convertir tabla HTML actual a Markdown…**. Cada conversión muestra una vista previa y reemplaza la tabla en un único paso reversible.

Se usa GFM normal cuando basta; para estructuras complejas se conservan `<`, `^` y `||`. No se convierten enlaces, fórmulas ni formatos enriquecidos incompatibles. Si se perderán colores, anchos u otros atributos HTML, se exige aceptación expresa. El editor visual de celdas no edita el HTML resultante: conviértelo de nuevo a Markdown para modificar la estructura.

Si se interrumpe la edición, usa **Recuperar borradores de celda interrumpidos** para copiar el texto. Los borradores se pierden al reiniciar Obsidian o el complemento.

<!-- section: settings -->
## Ajustes

«General»: idioma, pegado HTML y conflictos. «Vistas»: lectura, vista previa, diagnósticos y uso del editor en tablas GFM normales. «Apariencia»: estilo, ancho, espaciado y filas alternas.

Elige Seguir tema, Cuadrícula o Tabla de tres líneas. Cambiar la apariencia o el idioma de la interfaz no modifica Markdown ni la dirección de la nota.

Debajo de «Líneas y fondo» y «Diseño y espaciado», una tabla de ejemplo refleja los cambios al instante. Usa texto fijo y no lee ni edita notas. Los ajustes se aplican a las tablas de toda la bóveda y se guardan automáticamente.

Las celdas combinadas y los encabezados de columna de varias filas usan sintaxis Markdown adicional que los conversores habituales pueden no entender. [DocWen Assistant](https://github.com/ZHYX91/obsidian-docwen-assistant/blob/main/docs/i18n/README.es-ES.md) y la aplicación local independiente DocWen pueden convertir las tablas admitidas a Word. En los ajustes de DocWen, abre «Analizar Markdown» y activa la extensión de entrada de Structural Tables. Exporta la nota como DOCX con DocWen Assistant. En los ajustes de DocWen, abre «Generar Markdown» y activa la extensión de salida de Structural Tables. Después, convierte el archivo DOCX a Markdown. Esta conversión con DocWen Assistant está disponible en equipos con Windows o Linux.

<!-- section: limitations -->
## Limitaciones

No es una hoja de cálculo y no evalúa fórmulas. No permite estilos por celda, títulos de tabla, Markdown de bloques dentro de celdas ni saltos de línea reales en el origen.

El HTML importado se convierte en texto y saltos visuales `<br>` compatibles. GFM normal no conserva todas las combinaciones y la conversión a Base aplana los encabezados.

<!-- section: privacy-and-security -->
## Privacidad y seguridad

Las tablas se procesan localmente. No se suben notas ni se recopilan estadísticas. La lectura de una tabla no modifica su Markdown.

Las imágenes y fuentes externas siguen las reglas de red de Obsidian y del tema. No publiques rutas ni contenido privado de tus notas en los informes de errores.

<!-- section: development -->
## Desarrollo

Usa Node.js `24.19.0` y npm `11.17.0`. Instala las dependencias fijadas con `npm ci`.

[Documentación para desarrolladores](../README.md) · [Cómo contribuir](../../CONTRIBUTING.md) · [Registro de cambios](../../CHANGELOG.md) · [Política de seguridad](../../SECURITY.md)

<!-- section: support -->
## Ayuda

Para preguntas usa Q&A; para propuestas, Ideas; y para errores reproducibles, GitHub Issues. Indica la versión de Obsidian, el tema, el Markdown de la tabla y los resultados esperado y real.

[Q&A](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/q-a) · [Ideas](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/ideas) · [GitHub Issues](https://github.com/ZHYX91/obsidian-structural-tables/issues/new/choose) · [Informar de un problema de seguridad en privado](https://github.com/ZHYX91/obsidian-structural-tables/security/advisories/new)

Comunica las vulnerabilidades de manera privada mediante el sistema de informes de seguridad.

<!-- section: license -->
## Licencia

[MIT](../../LICENSE) © ZhengYX
