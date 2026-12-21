# Trabajo con Python3

### Introducción <a href="#introduction" id="introduction"></a>

Con el [lanzamiento de Dynamo 4.0](https://dynamobim.org/dynamo-core-4-0-release/), el equipo de Dynamo ha comunicado que Dynamo_PythonNet3 es el nuevo motor de Python para Dynamo basado en CPython 3.11 y en la biblioteca Python.NET v3. Este cambio supone un momento importante en la evolución continua de la creación de secuencias de comandos de Python en Dynamo. La introducción de PythonNet3 supone un hito en comparación con la implementación anterior de CPython3 (basada en PythonNet 2.5). Aunque esta última opción podría resultar frustrante debido a su falta de flexibilidad dentro del ecosistema de .NET, PythonNet3 subsana eficazmente estas carencias.

Este nuevo motor logra la difícil tarea de conciliar dos mundos: ofrece una interoperabilidad comparable a la de IronPython, al mismo tiempo que permite, por fin, acceder al ecosistema moderno de Python y a sus eficaces bibliotecas basadas en C (NumPy, Pandas, etc.).

Para los desarrolladores que aún utilizan IronPython 2.7, ha llegado el momento de realizar la migración. Además de las ventajas técnicas que ofrece PythonNet3, el uso continuado del motor anterior plantea riesgos reales, entre los que destacan los siguientes:

* Obsolescencia técnica: Python 2.7 ha llegado al final de su ciclo de vida y ya no se realiza ningún tipo de mantenimiento.
* Seguridad: la presencia de vulnerabilidades conocidas (por ejemplo, urllib2) que nunca se corregirán.
* Limitaciones: imposibilidad total de utilizar paquetes modernos de PyPI.
* Incertidumbre de cara al futuro: la compatibilidad con las futuras versiones de .NET (9 y superiores) es cada vez más incierta.

A continuación, se detallan los principales cambios, las ventajas de adoptar PythonNet3 y las soluciones a los obstáculos más habituales en la migración.

Otra lectura recomendada es esta [entrada anterior del blog](https://dynamobim.org/pythonnet3-a-new-dynamo-python-to-fix-everything/) de Trygve Wastvedt.

Por lo tanto, la migración se ha llevado a cabo de la siguiente manera:

IronPython2 -> IronPython3 -> PythonNet3

![Distribución](../../.gitbook/assets/distribution.gif)

| **Funciones**   | **IronPython 2.7**             | **IronPython 3**       |       **Python.NET 2.5.x (conocido también como CPython3)**  | **Python.NET 3.x**|
| -------------- | -------------------------------|----------------------- | --------------                               | ------------------ |
| Concepto principal | Implementación de Python en .NET (con DLR)|Implementación de Python en .NET (con DLR)| Puerta de enlace a CPython | Puerta de enlace a CPython  |
| Versión de Python| Python 2.7 | Python 3.4 (actualmente)  | Python 2.7, Python 3.5 - 3.9  | Python 3.7+ (moderno) |
| Compatibilidad con .NET|  .NET Framework y .Net Core/.NET 6/7/8 (compatibilidad incierta con futuras versiones de .NET) | .NET Framework y .NET Core/.NET 5+ |.NET Framework (principalmente)  | .NET Framework y .NET Core/.NET 5+  |
| Compatibilidad con las bibliotecas     |**Débil**. Incompatible con las bibliotecas de Python que utilizan extensiones de C.|**Débil**. La misma limitación fundamental que en v2.7.| **Excelente**. Acceso a todo el ecosistema de CPython.| **Excelente**. Acceso a todo el ecosistema moderno de PyPI (NumPy, Pandas, etc.). 
| Rendimiento     | Ideal para la interoperabilidad pura con .NET. |Ideal para la interoperabilidad pura con .NET.   | Depende de CPython. Ligera sobrecarga en las llamadas. |Depende de CPython. Ligera sobrecarga en las llamadas, pero con un alto nivel de optimización. |
| Estado del proyecto de Python     |**Obsoleto**. Ya no se realiza un mantenimiento activo. |**Activo**. La versión moderna y recomendada si elige IronPython |**Obsoleto**. Se ha sustituido por la versión 3.x. | **Activo**. El estándar del sector para la interoperabilidad de Python/.NET.|

### Observaciones sobre el motor CPython3 anterior
El motor CPython3 anterior se basaba en PythonNet 2.5 y presentaba varias limitaciones e inconvenientes, entre ellos, los siguientes:

1. **Conversión costosa de colecciones de .NET:** el motor ha realizado una conversión automática e implícita de las colecciones de .NET a listas nativas de Python. Este enfoque suponía un gran coste en términos de rendimiento debido a que se realizaba una copia profunda de los datos. Además, los cambios realizados en la lista de Python no se reflejaban en el objeto de .NET original.
2. **Dificultad de implementación de interfaces de clases .NET**: en CPython3 (PythonNet 2.5), era imposible usar fácilmente interfaces de clase .NET.
3. **Problemas con la sobrecarga del método**
4. **Operadores aritméticos binarios y unarios**: no se tienen en cuenta para los métodos de operadores de C#.
5. **Error de iteración**: un error provocaba que todas las instancias de las clases .NET se considerasen iterables; esto se ha resuelto en la versión más reciente.
