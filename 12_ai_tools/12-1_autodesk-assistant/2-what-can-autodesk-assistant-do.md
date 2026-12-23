# ¿Qué puede hacer Autodesk Assistant?

Autodesk Assistant puede realizar numerosas operaciones y utilizar nodos de biblioteca, bloques de código con DesignScript y nodos de Python personalizados. También es capaz de organizar y anotar secuencias de comandos de Dynamo mediante texto y regiones de color.

### Administración básica de listas

Autodesk Assistant es perfecto para automatizar pequeñas tareas sencillas que, de otra forma, serían repetitivas y tediosas. En este ejemplo, Autodesk Assistant crea dos listas de puntos y, a continuación, las conecta con líneas con un desfase de dos.
La solicitud exacta es: *Quiero dos conjuntos de puntos en dos líneas paralelas entre sí. Los conjuntos deben tener diez puntos cada uno. A continuación, conecta los puntos mediante líneas, aplicando un desfase de posición de dos puntos.*



### Depuración

Autodesk Assistant puede depurar o resolver las advertencias o los errores que puedan producirse en una secuencia de comandos de Dynamo. En la siguiente secuencia de comandos, se puede ver que hay una discrepancia en el tipo de entrada que se esperaría en un nodo **List.GetItemAtIndex**. 



En este caso, se ha utilizado Autodesk Assistant para depurar la secuencia de comandos y corregir el problema de la entrada. La solicitud exacta fue: *corrige el aviso del lienzo*



Autodesk Assistant identificó que se estaba utilizando como entrada una cadena cuando debería ser un número o un entero y procedió a corregir esta incidencia.

### Geometría

Autodesk Assistant puede crear geometrías complejas e intentará ajustarse en todo lo posible a la petición que se le haga. Para obtener los resultados deseados es fundamental dar instrucciones precisas. En este ejemplo, se pide a Autodesk Assistant que cree 10 esferas que vayan aumentando de diámetro cada vez en 1 unidad, comenzando con un diámetro de 1. Las esferas deben colocarse en una espiral ascendente. La indicación exacta fue: *quiero 10 esferas, cada una con un diámetro que sea 1 unidad más grande que la anterior, comenzando con un diámetro de 1. Colócalas en una espiral que se eleve hacia arriba.*

![](../../.gitbook/assets/AA_Geom_query.jpg)


Autodesk Assistant intenta ofrecer un resultado lo más ajustado posible a la solicitud, como se puede ver en la geometría creada aquí.
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


Autodesk Assistant puede generar nodos, bloques de código a medida y nodos de Python, pero, si no se especifica, tiene preferencia por utilizar bloques de código.

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

Si se le solicita, Autodesk Assistant puede reescribir una secuencia de comandos para priorizar el uso de un método concreto, si así se desea.

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

La secuencia de comandos se volverá a escribir siguiendo los criterios indicados.

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

Sin embargo, los resultados pueden ser ligeramente diferentes, especialmente si no se dieron ciertas variables en primer lugar.

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

Como se ha mencionado, Autodesk Assistant también puede crear nodos de Python si eso es lo que se busca.

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

Autodesk Assistant volverá a escribir la secuencia de comandos en el formato solicitado, lo que, una vez más, puede suponer pequeños cambios.

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### Manejo de datos

 Autodesk Assistant puede utilizar nodos de Revit para buscar en el documento de Revit vinculado al archivo de Dynamo y extraer información sobre el modelo de Revit. En este ejemplo concreto, se ha cargado en el programa un proyecto de ejemplo de Revit y se utiliza Autodesk Assistant para realizar consultas sobre el modelo. 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

La solicitud en este caso fue: *obtén las longitudes combinadas de todos los muros de este modelo que tengan un grosor inferior a 200 mm*. Como puede verse, Autodesk Assistant utilizó una secuencia de comandos para recopilar la información solicitada sobre el modelo y, a continuación, la mostró en la ventana de chat de Autodesk Assistant.

![](../../.gitbook/assets/AA_Data_Results.jpg)

Esta secuencia de comandos también se puede tomar para aplicar a otros modelos si se desea.

![](../../.gitbook/assets/AA_Data_Script.jpg)

### Funciones de búsqueda

> 1. Autodesk Assistant puede utilizar la web para buscar secuencias de comandos que ya existan en otro lugar y crear unas iguales o copiarlas en el lienzo



### Referencias del mundo real

Como Autodesk Assistant tiene acceso a Internet, también puede buscar referencias del mundo real para recrear edificios o formas que ya existen. En este ejemplo, se ha solicitado a Autodesk Assistant que cree una forma geométrica igual al emblemático edificio Gherkin (también conocido como 30 St Marys Axe) de Londres. 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

Para simplificar, la solicitud fue crear solo una forma geométrica, no elementos completos de Revit.
El texto de la solicitud fue: *quiero una secuencia de comandos que recree el edificio Gherkin de Londres, también conocido como St Marys Axe. De momento, basta con que la secuencia de comandos cree solo la geometría; por ahora, no necesito elementos de Revit.*

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

Como se puede ver, la geometría no coincide exactamente con la forma y requiere nodos adicionales para alcanzar la orientación correcta. 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

Sin embargo, una vez volteada la forma, se parece bastante a la del Gherkin y, como hay posibilidades de introducir microajustes, no es difícil llegar a una forma reconocible como este edificio. 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)