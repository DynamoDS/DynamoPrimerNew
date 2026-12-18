# Net Framework 4.x から Net Core に移行する
PythonNet3 は、Revit 2025 からパッケージ(PythonNet3 エンジン)として利用可能であるため、.NET Framework 4.x ではなく .NET 8+(Core)で実行されます。この変更は、相互運用性や特定の API に重大な影響を及ぼします。

一般的な例をいくつか示します。

## グローバル アセンブリ キャッシュ(GAC)へのアクセス

Windows GAC に存在する「アセンブリ」(_Excel Interop_ や _Word Interop_ など)を直接使用することができなくなりました。

**解決策:** _openpyxl_ や _OpenXML SDK_ などのネイティブ Python ソリューションへの移行を検討してください。Excel Interop の使用がどうしても必要な場合は、インスタンスを作成し、**.NET リフレクション**を使用して操作する必要があります。

**Excel Interop のためのリフレクションの使用例(抜粋):**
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

# メソッドと名前空間を変更する
一部の Windows 固有の技術や古い技術は、削除または、新しい名前空間を使用した新しい実装に置き換えられました。

### COM オブジェクトへのアクセス
指定されたオブジェクトの実行中の COM インスタンスを取得するメソッド Marshal.GetActiveObject() は、使用できなくなりました。

**解決策:**

 1. 使用中のファイルのパスがわかっている場合は、_BindToMoniker_ を使用します。
 2. クラス構造 _Marshal.GetActiveObject()_ を使用して C# でライブラリをコーディングします。
_BindToMoniker_ の**使用例**:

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