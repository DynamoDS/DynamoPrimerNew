# Migración de CPython3 (PythonNet2.5) a PythonNet3

Esta migración es más sencilla, pero implica cambios fundamentales en la administración de tipos de .NET.

**Por supuesto, se debe tener en cuenta todo lo mencionado en la sección anterior.**

PythonNet3 tiene como objetivo acercar la experiencia de "Python en Dynamo" a la que ofrece IronPython, al mismo tiempo que aprovecha el ecosistema de CPython (NumPy, Pandas, etc.). Es el estándar del sector para la interoperabilidad de Python/.NET.

# Principales ventajas y mejoras

| **Funciones**   | **PythonNet3 (Python 3.7+/Python.NET v3)**     | **Comentarios**       |   
| -------------- | -------------------------------|----------------------- | 
| **Ecosistema de CPython** | Acceso excelente a todo el ecosistema moderno de PyPI (NumPy, Pandas, etc.).|| 
| **Mecanismo de recopilación de .NET** | Se elimina la conversión automática. El objeto es una "vista" de la colección de .NET, sin copiar los datos, lo que mejora el rendimiento. Sin embargo, se implementan las interfaces de colecciones estándar de Python de _collections.abc_.|| 
| **IEnumerable** | PyObject ahora implementa IEnumerable, además de IEnumerable<T>. Se ha corregido un error en el que todas las instancias de clase .NET se trataban como iterables.
Por ejemplo, _hasattr(pyObject, "__iter___").|| 
|**LINQ** | Capacidad para utilizar extensiones de métodos LINQ en _IEnumerable<T>_.|Función de Dynamo| 
| **Sobrecarga del método** |Se ha mejorado la compatibilidad, incluso para los métodos con parámetros de tipo genérico (<T>).|| 
| **Operadores de C#** |Los operadores aritméticos binarios y unarios de Python ahora llaman a los métodos de operador de C# correspondientes.|| 
| **Interfaces de clases .NET** |Compatibilidad simplificada con las interfaces de clases .NET.|Función de Dynamo| 
| **Parámetros de salida o referencia** | En Python, ahora puede sobrecargar los métodos de.NET que utilizan parámetros _ref_ y _out_. Para ello, debe devolver los valores ​​de estos parámetros modificados en forma de tupla.|| 
| **Operadores aritméticos de C#** | Los operadores aritméticos binarios y unarios de Python ahora llaman a los métodos de operador de C# correspondientes.|| 
| **Patrimonio y constructores** | Si sobrecarga el método __init__ de un tipo de .NET en Python, ahora debe llamar explícitamente al constructor de la clase base mediante _super().__init___(...).|| 
| **Conversiones de enumeraciones** | La conversión implícita entre enumeraciones de C# y enteros de Python está desactivada. Ahora debe utilizar miembros de enumeración (por ejemplo,_MonEnum.Option_). _Además, el método de .NET **Enum.Value.ToString()** ahora devuelve el nombre del valor en lugar de su entero._|Similar a IronPython|

# Más información sobre algunos aspectos
### Implementación de interfaces de clases .NET
En CPython3 (PythonNet2.5), es imposible utilizar fácilmente interfaces de clases .NET. Esto ahora se soluciona con Dynamo_PythonNet3.

Notas:

- Una clase de Python derivada de una clase .NET debe tener el atributo __namespace__.
- La clase _Custom_FamilyOption_ incluye un ejemplo con los parámetros _ref_ y _out_ que se devuelven en forma de tupla.

```py
class Custom_SelectionElem(ISelectionFilter):
    __namespace__ = "SelectionNameSpace_tEfYX0DHE"
    
    def __init__(self, bic):
        super().__init__() # necessary  if you override the __init__ method
        self.bic = bic
       
    def AllowElement(self, e):
        if e.Category.Id == ElementId(self.bic):
            return True
        else:
            return False
    def AllowReference(self, ref, point):
        return True



class Custom_FamilyOption(IFamilyLoadOptions) :
    __namespace__ = "FamilyOptionNameSpace_tEfYX0DHE"

    def __init__(self):
        super().__init__() # necessary  if you override the __init__ method
       
    def OnFamilyFound(self, familyInUse, _overwriteParameterValues):
        overwriteParameterValues = True
        return (True, overwriteParameterValues)

    def OnSharedFamilyFound(self, sharedFamily, familyInUse, source, _overwriteParameterValues):
        overwriteParameterValues = True     
        return (True, overwriteParameterValues)
```

### Sin conversión de colecciones y matrices de .NET

Este es el cambio principal de CPython3 (PythonNet 2.5), que realizaba una conversión implícita automática.

Con PythonNet3, tenga en cuenta lo siguiente:

> 1. Se elimina la conversión automática.
> 2. Las colecciones y las matrices de .NET ahora implementan las interfaces de colecciones estándar de Python (collections.abc).
> 3. El objeto .NET se comporta como una "vista", lo que resulta eficaz porque no se copian los datos.
> 4. Puede utilizar métodos .NET como LINQ directamente en estos objetos.
> 5. Para utilizar métodos específicos de las listas de Python (como "append()") o la indexación entre corchetes, es necesario realizar una conversión explícita mediante "list()".

**Consecuencias en la indexación de IEnumerable<T>:**

La indexación directa _[index]_ es imposible en tipos _IEnumerable_ devueltos por determinados métodos.

A continuación, se muestra un ejemplo con PythonNet3 en el que no se puede utilizar la indexación porque el método _face. ToProtoType()_ devuelve un "IEnumerable" y no un "IList<T>".

**Código anterior (o incorrecto):**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**Nuevo código (mediante LINQ o conversión):**
```python
clr.AddReference("System.Core")
clr.ImportExtensions(System.Linq)

element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can use LINQ
ds_surface = face.ToProtoType().First() 

# OR convert to python list
# ToProtoType() on Revit face return an IEnumerable so we need convert to python list to user indexer
ds_surface = list(face.ToProtoType())[0] 
OUT = ds_surface
```

### LINQ

Consejo:

- Al transferir una función lambda como un parámetro de función, se debe convertir explícitamente, por ejemplo, a _System.Func[<input_type>, <output_type>]_.
- Algunas bibliotecas de extensiones aún no funcionan, como _DataTableExtensions_.

**Ejemplo de uso de los métodos de extensión de LINQ**
```python
import sys
import clr
import System
from System.Collections.Generic import List, IList

clr.AddReference("System.Reflection")
from System.Reflection import Assembly

clr.AddReference('RevitAPI')
import Autodesk
from Autodesk.Revit.DB import *
import Autodesk.Revit.DB as DB


clr.AddReference('RevitServices')
import RevitServices
from RevitServices.Persistence import DocumentManager
doc = DocumentManager.Instance.CurrentDBDocument

clr.AddReference("System.Core")
clr.ImportExtensions(System.Linq)

resultB = FilteredElementCollector(doc).OfClass(FamilySymbol).WhereElementIsElementType()\
            .Where(System.Func[DB.Element, System.Boolean](lambda e_type : "E1" in e_type.Name))\
            .ToList()
           
resultC = FilteredElementCollector(doc).OfClass(FamilySymbol).WhereElementIsElementType()\
            .FirstOrDefault(System.Func[DB.Element, System.Boolean](lambda e_type : "E1" in e_type.Name))
           
resultD = FilteredElementCollector(doc).OfClass(FamilySymbol).WhereElementIsElementType()\
            .FirstOrDefault(System.Func[DB.Element, System.Boolean](lambda e_type : "E12" in e_type.Name))
           
resultGroup = FilteredElementCollector(doc).OfClass(FamilySymbol).WhereElementIsElementType()\
            .GroupBy[DB.Element, System.String](System.Func[DB.Element, System.String](lambda e_type :  e_type.Name))\
            .Select[System.Object, System.Object](System.Func[System.Object, System.Object](lambda x : x.ToList()))
           
           
assemblies = System.AppDomain.CurrentDomain.GetAssemblies()
assemblies_name = assemblies\
    .OrderBy[Assembly, System.String](System.Func[Assembly, System.String](lambda x : x.GetName().Name))\
    .Select[Assembly, System.String](System.Func[Assembly, System.Int32, System.String](lambda asm, index : f"{index + 1} : {asm.GetName().Name}"))
           
print(assemblies_name.GetType())
OUT = resultB.ToList(), resultC, resultD, resultGroup.ToList(), assemblies_name
```
