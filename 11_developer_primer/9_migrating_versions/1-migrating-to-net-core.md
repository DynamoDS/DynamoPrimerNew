# Переход с Net Framework 4.x на Net Core
Движок PythonNet3 доступен в Revit 2025 в виде пакета (называемого PythonNet3 Engine) и, следовательно, работает на базе .NET 8 (Core) или более поздних версий вместо .NET Framework 4.x. Данное изменение имеет важные следствия для взаимодействия и некоторых API.

Вот несколько типичных примеров.

## Доступ к глобальному кэшу сборок

Теперь стало невозможно напрямую использовать «сборки» из глобального кэша сборок Windows (например, _Excel Interop_ или _Word Interop_).

**Решение.** Подумайте о переходе на собственные решения Python, такие как _openpyxl_ или _OpenXML SDK_. Если использование Excel Interop абсолютно необходимо, вам нужно будет создать экземпляр и использовать **рефлексию .NET** для взаимодействия с ним.

**Пример использования рефлексии для Excel Interop (фрагмент):**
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

# Изменение методов и пространств имен
Некоторые технологии, используемые только в Windows или устаревшие, были удалены или заменены новыми реализациями с новыми пространствами имен.

### Доступ к объектам COM
Метод Marshal.GetActiveObject() для получения работающего экземпляра COM указанного объекта больше недоступен.

**Решения.**

 1. Используйте _BindToMoniker_, если известен путь к используемому файлу.
 2. Создайте библиотеку на C#, используя структуру класса _Marshal.GetActiveObject()_
**Пример использования** _BindToMoniker_:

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