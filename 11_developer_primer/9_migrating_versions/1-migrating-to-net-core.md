# Migracja z Net Framework 4.x do Net Core
Aparat PythonNet3 jest dostępny w programie Revit 2025 jako pakiet (o nazwie PythonNet3 Engine), dlatego działa pod kontrolą platformy .NET 8+ (Core), a nie .NET Framework 4.x. Ta zmiana ma istotne konsekwencje dla zgodności operacyjnej i niektórych interfejsów API.

Oto kilka typowych przykładów:

## Dostęp do globalnej pamięci podręcznej zestawu (GAC)

Obecnie nie jest możliwe bezpośrednie używanie zestawów obecnych w pamięci GAC systemu Windows (takich jak _Excel Interop_ lub _Word Interop_).

**Rozwiązanie:** rozważ migrację do natywnych rozwiązań Python, takich jak _openpyxl_ lub _pakiet SDK OpenXML_. Jeśli korzystanie z funkcji Excel Interop jest absolutnie konieczne, utwórz wystąpienie i używaj do pracy z nim przestrzeni nazw **Reflection platformy .NET**.

**Przykład użycia przestrzeni nazw Reflection w przypadku zestawu Excel Interop (fragment):**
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

# Zmienianie metod i przestrzeni nazw
Niektóre technologie specyficzne dla systemu Windows lub przestarzałe zostały usunięte lub zastąpione nowymi implementacjami z nowymi przestrzeniami nazw.

### Uzyskiwanie dostępu do obiektów COM
Metoda Marshal.GetActiveObject() umożliwiająca pobranie uruchomionego wystąpienia COM określonego obiektu nie jest już dostępna.

**Rozwiązania:**

 1. Użyj metody _BindToMoniker_, jeśli znasz ścieżkę używanego pliku.
 2. Napisz kod biblioteki w języku C# przy użyciu struktury klas _Marshal.GetActiveObject()_.
**Przykład użycia metody** _BindToMoniker_:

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