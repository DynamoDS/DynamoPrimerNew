# Migrar do Net Framework 4.x para o Net Core
O PythonNet3 está disponível a partir do Revit 2025 como um pacote (chamado Mecanismo PythonNet3) e, portanto, é executado no .NET 8 ou superior (Core) em vez do .NET Framework 4.x. Essa alteração tem implicações significativas na interoperabilidade e determinadas APIs.

Aqui estão alguns exemplos comuns:

## Acesso ao GAC (Global Assembly Cache)

Agora é impossível usar diretamente as “montagens” presentes no GAC do Windows (como _Interoperabilidade do Excel_ ou _Interoperabilidade do Word_).

**Solução:** Considere migrar para soluções Python nativas, como _openpyxl_ ou _SDK do OpenXML_. Se o uso da Interoperabilidade do Excel for absolutamente necessário, você deverá criar uma instância e usar A **Reflexão no .NET** para interagir com ela.

**Exemplo de uso da Reflexão para interoperabilidade no Excel (trecho):**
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

# Alterar métodos e namespaces
Algumas tecnologias obsoletas ou específicas do Windows foram removidas ou substituídas por novas implementações com novos namespaces.

### Acessar objetos COM
O método Marshal.GetActiveObject() para obter a instância COM em execução de um objeto especificado não está mais disponível.

**Soluções:**

 1. Use _BindToMoniker_ se souber o caminho do arquivo em uso.
 2. Codifique uma biblioteca em C# usando a estrutura de classe _Marshal.GetActiveObject()_
**Exemplo de uso de** _BindToMoniker_:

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