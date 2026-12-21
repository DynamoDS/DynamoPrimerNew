# Migración de Net Framework 4.x a Net Core
PythonNet3 está disponible a partir de Revit 2025 como un paquete (denominado "PythonNet3 Engine") y, por lo tanto, se ejecuta en .NET 8+ (Core) en lugar de en .NET Framework 4.x. Este cambio tiene implicaciones significativas para la interoperabilidad y determinadas API.

A continuación, se indican algunos ejemplos frecuentes:

## Acceso a la caché de montajes global (GAC)

En la actualidad, resulta imposible utilizar directamente los montajes presentes en la GAC de Windows (como _Excel Interop_ o _Word Interop_).

**Solución:** Considere la posibilidad de migrar a soluciones nativas de Python como _openpyxl_ u _OpenXML SDK_. Si el uso de Excel Interop es absolutamente necesario, deberá crear una instancia y utilizar **.NET Reflection** para interactuar con ella.

**Ejemplo de uso de Reflection para Excel Interop (extracto):**
```python
import clr
import sys
import System
from System import Array
from System.Collections.Generic import List, Dictionary, IDictionary

clr.AddReference("System.Reflection")
from System.Reflection import BindingFlags

from System.Runtime.InteropServices import Marshal

clr.AddReference("System.Core")
clr.ImportExtensions(System.Linq)

xls_filePath = IN[0]
xls_SheetName = IN[1]
dict_values = {}

systemType = System.Type.GetTypeFromProgID("Excel.Application", True)
try:
    ex = System.Activator.CreateInstance(systemType)
except:
    methodCreate = next((m for m in clr.GetClrType(System.Activator)\
            .GetMethods() if "CreateInstance(System.Type)" in m.ToString()), None)
    ex = methodCreate.Invoke(None, (systemType, ))

ex.Visible = False
workbooks = ex.GetType().InvokeMember("Workbooks", BindingFlags.GetProperty ,None, ex, None)
workbook = workbooks.GetType().InvokeMember("Open", BindingFlags.InvokeMethod , None, workbooks, (xls_filePath, )) 
worksheets = workbook.GetType().InvokeMember("Worksheets", BindingFlags.GetProperty ,None, workbook, None)

ws = worksheets.GetType().InvokeMember("Item", BindingFlags.GetProperty ,None, worksheets, (xls_SheetName,))

```

# Cambio de métodos y espacios de nombres
Se han eliminado algunas tecnologías específicas de Windows u obsoletas, o bien se han sustituido por nuevas implementaciones con nuevos espacios de nombres.

### Acceso a objetos COM
El método Marshal.GetActiveObject() para obtener la instancia COM en ejecución de un objeto especificado ya no está disponible.

**Soluciones:**

 1. Utilice _BindToMoniker_ si conoce la ruta del archivo en uso.
 2. Codifique una biblioteca en C# mediante la estructura de clases _Marshal.GetActiveObject()_.
**Ejemplo de uso de** _BindToMoniker_:

```python
import clr
import os
import time
import System

clr.AddReference("System.Reflection")
from System.Reflection import BindingFlags

clr.AddReference("AcMgd")
clr.AddReference("AcCoreMgd")
clr.AddReference("Autodesk.AutoCAD.Interop")

from System import *

from Autodesk.AutoCAD.Runtime import *
from Autodesk.AutoCAD.ApplicationServices import *
from Autodesk.AutoCAD.Interop import *
from Autodesk.AutoCAD.ApplicationServices import Application as acapp

changeViewCommand = "_VIEW "

adoc = Application.DocumentManager.MdiActiveDocument
currentFileName = adoc.Name
print(currentFileName)
com_doc = System.Runtime.InteropServices.Marshal.BindToMoniker(currentFileName)
args = System.Array[System.Object]([changeViewCommand])
com_doc.GetType().InvokeMember("SendCommand", BindingFlags.InvokeMethod, None, com_doc, args)

OUT = True
```