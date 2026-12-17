# Migrace rozhraní Net Framework 4.x na Net Core
PythonNet3 je k dispozici v aplikaci Revit 2025 jako balíček (s názvem PythonNet3 Engine), a proto běží pod rozhraním .NET 8+ (Core) místo rozhraní .NET Framework 4.x. Tato změna má významné důsledky pro interoperabilitu a některá rozhraní API.

Zde je několik běžných příkladů:

## Přístup ke globální mezipaměti sestavy (GAC)

Nyní není možné přímo používat „sestavy“ přítomné v globální mezipaměti systému Windows (například _Interoperabilita aplikace Excel_ nebo _Interoperabilita aplikace Word_).

**Řešení:** Zvažte migraci na nativní řešení jazyka Python, jako je _openpyxl_ nebo _OpenXML SDK_. Pokud je použití zprostředkovatelské spolupráce aplikace Excel naprosto nezbytné, je nutné vytvořit instanci a použít **.NET Reflection** k interakci s ní.

**Příklad použití reflexe pro interoperabilitu aplikace Excel (výňatek):**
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

# Změna metod a oborů názvů
Některé technologie specifické pro Windows nebo zastaralé byly odstraněny nebo nahrazeny novými implementacemi s novými jmennými prostory.

### Přístup k objektům COM
Metoda Marshal.GetActiveObject() k získání spuštěné instance modelu COM určeného objektu již není k dispozici.

**Řešení:**

 1. Pokud znáte cestu k používanému souboru, použijte _BindToMoniker_.
 2. Vytvořte kód knihovny v jazyce C# pomocí struktury třídy _Marshal.GetActiveObject()_
**Příklad použití** _BindToMoniker_:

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