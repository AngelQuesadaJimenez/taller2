# Contacto del taller

Se tomó como referencia el panel situado debajo de Ubicación en el [prototipo de Figma](https://www.figma.com/make/zeo9KeItwfcQ0JBI74lXRh/R%C3%ADo-Segundo-Auto-Workshop-Website?p=f&preview-route=%2F%23ubicacion).

| Elemento | Referencia de Figma | Aplicación |
| --- | --- | --- |
| Panel | Superficie grafito redondeada que reúne la presentación y el formulario | Un panel Glass adaptable al tema, con la misma distribución en claro y oscuro |
| Jerarquía en escritorio | Eyebrow ámbar y título a la izquierda, primera fila de campos alineada a la derecha | Distribución 40/60 del espacio entre columnas. Los tres teléfonos quedan bajo la introducción en filas compactas |
| Formulario | Campos en dos columnas, descripción y botón ámbar a todo el ancho | Nombre y tipo de consulta en la primera fila, componente e identificación en la segunda. El botón incorpora el icono oficial de WhatsApp a la izquierda |
| Móvil | El formulario tiene prioridad en el brief | Título, formulario, botón y enlaces directos, en ese orden. A 768 px el panel ya coloca los bloques uno debajo del otro y conserva dos campos por fila |

Las capturas muestran el panel completo a igual ancho antes y después. En español y sin desplegar los campos opcionales, pasó de **899 a 547 px** de alto en escritorio y de **1521 a 1071 px** en móvil.

| Ancho y tema | Antes | Después |
| --- | --- | --- |
| 1440 px · oscuro | [Ver captura](evidencia-contacto/antes-1440-dark.png) | [Ver captura](evidencia-contacto/despues-1440-dark.png) |
| 390 px · claro | [Ver captura](evidencia-contacto/antes-390-light.png) | [Ver captura](evidencia-contacto/despues-390-light.png) |

La matriz de Playwright recorre siete anchos entre 320 y 1920 px en ES/EN y en ambos temas. Comprueba la posición de los campos y del icono, las alturas de los controles, la accesibilidad y el desbordamiento. Las pruebas de consulta validan el enlace preparado para WhatsApp y su contenido al alternar entre placa, datos del vehículo, compra y reparación.
