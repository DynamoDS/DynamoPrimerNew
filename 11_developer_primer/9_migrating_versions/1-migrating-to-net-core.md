# 从 Net Framework 4.x 移植到 Net Core
PythonNet3 在 Revit 2025 中以软件包（称为 PythonNet3 Engine）的形式提供，因此可以在 .NET 8+ (Core) 而不是 .NET Framework 4.x 下运行。此更改对互操作性和某些 API 具有重大影响。

以下是一些常见示例：

## 访问全局程序集缓存 (GAC)

现在无法直接使用 Windows GAC 中存在的“程序集”（如 _Excel Interop_ 或 _Word Interop_）。

**解决方案：**考虑移植到原生 Python 解决方案，如 _openpyxl_ 或 _OpenXML SDK_。如果绝对需要使用 Excel Interop，则必须创建实例并使用 **.NET 反射**与其交互。

**使用反射进行 Excel Interop 的示例（摘录）：**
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

# 更改方法和名称空间
某些 Windows 特定的或过时的技术已被删除或替换为具有新名称空间的新实现。

### 访问 COM 对象
用于获取指定对象正在运行的 COM 实例的方法 Marshal.GetActiveObject() 不再可用。

**解决方案：**

 1. 如果知道正在使用的文件的路径，请使用 _BindToMoniker_。
 2. 使用类结构 _Marshal.GetActiveObject()_ 在 C# 中编写库
**使用** _BindToMoniker_ 的示例：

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