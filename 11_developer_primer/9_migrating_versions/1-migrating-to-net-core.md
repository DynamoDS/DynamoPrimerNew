# Migrazione da .NET Framework 4.x a .NET Core
PythonNet3 è disponibile a partire da Revit 2025 come pacchetto (denominato PythonNet3 Engine) e, pertanto, funziona con .NET 8 e versioni successive (Core) anziché con .NET Framework 4.x. Questa modifica ha importanti implicazioni per l'interoperabilità e per alcune API.

Di seguito sono riportati alcuni esempi comuni:

## Accesso alla Global Assembly Cache (GAC)

Ora è impossibile utilizzare direttamente gli "assiemi" presenti nella GAC di Windows (come _Excel Interop_ o _Word Interop_).

**Soluzione:** valutare la possibilità di eseguire la migrazione a soluzioni di Python native come _openpyxl_ o _OpenXML SDK_. Se l'utilizzo di Excel Interop è assolutamente necessario, occorre creare un'istanza e utilizzare **.NET Reflection** per interagire con quest'ultima.

**Esempio di utilizzo di Reflection per Excel Interop (estratto):**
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

# Modifica di metodi e spazi dei nomi
Alcune tecnologie specifiche di Windows o obsolete sono state rimosse o sostituite da nuove implementazioni con nuovi spazi dei nomi.

### Accesso agli oggetti COM
Il metodo Marshal.GetActiveObject() per ottenere l'istanza COM in esecuzione di un oggetto specificato non è più disponibile.

**Soluzioni:**

 1. Utilizzare _BindToMoniker_ se si conosce il percorso del file in uso.
 2. Codificare una libreria in C# utilizzando la struttura delle classi _Marshal.GetActiveObject()_.
**Esempio di utilizzo di** _BindToMoniker_:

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