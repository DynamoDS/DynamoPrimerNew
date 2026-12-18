# 從 Net Framework 4.x 移轉至 Net Core
PythonNet3 在 Revit 2025 中以套件 (稱為 PythonNet3 引擎) 提供，因此可在 .NET 8+ (Core) 下執行，而不是在 .NET Framework 4.x 下執行。此變更對互通性和某些 API 具有重大影響。

以下是一些常見範例：

## 可存取「全域組件快取」(GAC)

現在無法直接使用 Windows GAC 中的「組件」(例如 _Excel Interop_ 或 _Word Interop_)。

**解決方法：**請考慮移轉到原生 Python 解決方案，例如 _openpyxl_ 或 _OpenXML SDK_。如果必須使用 Excel Interop，您必須建立例證並使用 **.NET Reflection** 與其互動。

**使用適用於 Excel Interop 的 Reflection 範例 (摘錄)：**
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

# 變更方法和命名空間
某些 Windows 特定或舊型技術已移除，或被有新命名空間的新實作取代。

### 存取 COM 物件
現在無法再使用方法 Marshal.GetActiveObject() 取得指定物件的執行中 COM 例證。

**解決方法：**

 1. 如果您知道使用中檔案的路徑，請使用 _BindToMoniker_。
 2. 使用 C# 的 _Marshal.GetActiveObject()_ 類別結構撰寫資源庫程式碼
**使用** _BindToMoniker_ 的範例：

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