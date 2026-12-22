# Net Framework 4.x에서 Net Core로 마이그레이션하기
PythonNet3는 Revit 2025에서 패키지(PythonNet3 엔진이라고 함)로 제공되므로 .NET Framework 4.x 대신 .NET 8+(Core)에서 실행됩니다. 이러한 변경 사항은 상호 운용성 및 특정 API에 중요한 영향을 미칩니다.

다음은 몇 가지 일반적인 예입니다.

## GAC(Global Assembly Cache)에 대한 액세스

이제 Windows GAC(예: _Excel Interop_ 또는 _Word Interop_)에 있는 "조합"을 직접 사용할 수 없습니다.

**해결 방법:** _openpyxl_ 또는 _OpenXML SDK_와 같은 기본 Python 솔루션으로 마이그레이션하는 것이 좋습니다. Excel Interop을 반드시 사용해야 하는 경우 인스턴스를 작성하고 **.NET Reflection**을 사용하여 상호 작용해야 합니다.

**Excel Interop을 위해 Reflection 사용 예시(발췌한 내용):**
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

# 메서드 및 네임스페이스 변경
일부 Windows 관련 기술 또는 더 이상 사용되지 않는 기술이 제거되었거나 새 네임스페이스를 포함하는 새 구현으로 대체되었습니다.

### COM 객체에 액세스
지정된 객체의 실행 중인 COM 인스턴스를 가져오는 Marshal.GetActiveObject() 메서드를 더 이상 사용할 수 없습니다.

**해결 방법:**

 1. 사용 중인 파일의 경로를 알고 있는 경우 _BindToMoniker_를 사용합니다.
 2. 클래스 구조 _Marshal.GetActiveObject()_를 사용하여 C#으로 라이브러리 코딩
_BindToMoniker_ **사용 예시**:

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