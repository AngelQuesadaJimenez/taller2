# Galería de reparaciones del taller

La galería muestra el arrancador del Land Cruiser V8 después de la reparación como fotografía principal. A su lado aparecen la misma unidad al ingresar y el antes y después del alternador Audi Q5. «Ver más trabajos» conserva las comparaciones del arrancador Lexus IS250 y del alternador Audi Q7. Los cuatro modelos y los tipos de pieza se comprobaron en los montajes originales del taller.

El panel «¿Tu alternador o arrancador necesita revisión?» cierra la galería con el enlace a contacto. Comparte el borde, el fondo translúcido y los estados de foco del sitio. La burbuja de WhatsApp cede su espacio cuando coincide con el panel.

## Antes y después

| Ancho y tema | Diseño anterior | Galería actual |
| --- | --- | --- |
| 1440 px · oscuro | [Antes](evidencia-reparaciones/antes-1440-dark.png) | [Después](evidencia-reparaciones/despues-1440-dark.png) |
| 390 px · claro | [Antes](evidencia-reparaciones/antes-390-light.png) | [Después](evidencia-reparaciones/despues-390-light.png) |

Las capturas muestran la sección completa, en español y con «Ver más trabajos» cerrado. A 1440 px la altura pasó de 1312 a 1157 px. A 390 px pasó de 871 a 1368 px al ampliar la fotografía principal y dedicar una fila legible a cada foto secundaria. En tableta, las tres fotos secundarias quedan debajo de la principal.

Las ocho imágenes reutilizan las variantes WebP del catálogo del taller. Cada enlace abre una versión ampliada. El navegador selecciona una resolución según el ancho y la densidad de la pantalla. Las dimensiones de cada fotografía reservan su espacio durante la carga.

## Comprobaciones

Las pruebas de la galería recorren 320, 375, 390, 768, 1024, 1440 y 1920 px en español e inglés, con ambos temas. Comprueban la jerarquía de las fotos, su proporción, la ausencia de desbordamiento, la apertura y cierre por teclado y la llegada a contacto. La auditoría de axe con las ocho fotos desplegadas dio cero infracciones WCAG A/AA en las cuatro combinaciones de tema e idioma ensayadas en escritorio.

En Edge se retrasó la respuesta de las cuatro fotografías destacadas para comparar sus cajas y la posición del panel antes y después de la descarga. En una pantalla de 390 px a densidad 2× y otra de 1440 px a 1× se transfirieron 78 498 bytes por las cuatro solicitudes en cada caso, incluidos los encabezados estimados por Resource Timing. La variación máxima de posición o tamaño fue inferior a 0,05 px y no se registraron eventos de desplazamiento de diseño atribuibles a la galería en ese intervalo.
