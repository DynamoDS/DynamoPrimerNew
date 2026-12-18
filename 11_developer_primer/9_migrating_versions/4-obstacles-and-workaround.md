# 使用 PythonNet3 時遇到的障礙與權宜辦法

### 「索引子」類型的性質

「索引子」類型的性質 (例如存取 Revit API 中的 _Space_ ) 不再直接使用括號語法來處理。索引子必須由對應的 _get_ 方法取代。

**範例：**

**舊程式碼：**

```py 
space = elem.Space[phase]
```
**新程式碼：**
```py
space = elem.get_Space(phase)
```
### Python set 集合中的錯誤
Python 集合 _set()_ 不接受 _ElementId.InvalidId_ 類型的物件。

**權宜辦法：**
- 建置 _set()_ 時篩選無效的 ID
- 使用 .NET 類別 _HashSet<T>

**範例 (篩選)：**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### 對 .NET 物件使用「with」陳述句

與 IronPython 不同，對 .NET 物件 (實作介面 _IDisposable_) 使用關鍵字 _with_ 目前會在 PythonNet3 擲出錯誤。

**權宜辦法：**建置自訂介面環境管理員，明確處理 _Dispose()_ 方法。

**範例 (自訂介面環境管理員 CManager)：**

```py
import sys
import clr
import System

# Add Assemblies for AutoCAD and Civil3D
clr.AddReference('AcMgd')
clr.AddReference('AcCoreMgd')
clr.AddReference('AcDbMgd')
clr.AddReference('AecBaseMgd')
clr.AddReference('AecPropDataMgd')
clr.AddReference('AeccDbMgd')

# Import references from AutoCAD
from Autodesk.AutoCAD.Runtime import *
from Autodesk.AutoCAD.ApplicationServices import *
from Autodesk.AutoCAD.EditorInput import *
from Autodesk.AutoCAD.DatabaseServices import *
from Autodesk.AutoCAD.Geometry import *

# Import references from Civil3D
from Autodesk.Civil.ApplicationServices import *
from Autodesk.Civil.DatabaseServices import *

# The inputs to this node will be stored as a list in the IN variables.
dataEnteringNode = IN

adoc = Application.DocumentManager.MdiActiveDocument
editor = adoc.Editor

class CManager:
    """
    a custom context manager for Disposable Object
    """
    def __init__(self, obj):
        self.obj = obj
       
    def __enter__(self):
        return self.obj
       
    def __exit__(self, exc_type, exc_value, exc_tb):
        self.obj.Dispose()
        if exc_type:
            error = f"{exc_value} at line {exc_tb.tb_lineno}"
            raise ValueError( error)
        return self
             
        
dynCADObjects = IN[0]
with adoc.LockDocument():
    with CManager(adoc.Database) as db:
        print(db)
        with CManager(db.TransactionManager.StartTransaction()) as t:
            print(t)
            for dynObj in dynCADObjects:
                ent = t.GetObject(dynObj.AcadObjectId, OpenMode.ForWrite)
                ent.Layer = "Layer1"
                #a = 10 /0
            t.Commit()

print(f"{db.IsDisposed=}")
print(f"{t.IsDisposed=}")
```
### 繼承自介面的 .NET 物件
對於繼承自 .NET 介面的物件，可能需要將物件轉型 (轉換) 為該介面，才能使用繼承的方法。

**範例 (在 _PictureBox_ 呼叫 _BeginInit()_)：**

在以下範例中，您會看到執行明確轉型為 .NET 介面的 PythonNet 語法。

```py
class Form8(Form):
    def __init__(self):
        super().__init__() # necessary  if you override the __init__ method
        self.InitializeComponent()
   
    def InitializeComponent(self):
        self._pictureBox1 = System.Windows.Forms.PictureBox()
        System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()
        self.SuspendLayout()
```

_System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()_ 這一行就是對明確介面的方法呼叫：

- 它會透過實作 _ISupportInitialize_ 介面「轉型」(或者更確切地說是存取) 物件 _self._pictureBox1_。
- 然後呼叫此介面的 _BeginInit()_ 方法

### 指定為 _OUT_ 時，.NET 類別例證上的屬性遺失

指定為變數 _OUT_ 時，衍生自 .NET 類別的 Python 類別例證的屬性，可能會被 Dynamo 包裝函式移除。

**權宜辦法**：

在將 .NET 物件指定為 _OUT_ 之前，先包裝成一個簡單的 Python 類別。

**範例**：

```py
# Load the Python Standard and DesignScript Libraries
import sys
import clr

clr.AddReference('System.Drawing')
clr.AddReference('System.Windows.Forms')
import System.Drawing
import System.Windows.Forms

from System.Drawing import *
from System.Windows.Forms import *

class WrappNetObj:
     def __init__(self, obj):
         self.InnerObject = obj
     def __repr__(self):
         return "WrappNetObj_" + self.InnerObject.GetType().ToString()

class Form8(Form):
    def __init__(self):
        super().__init__()
        self.out_value = 7
        self.InitializeComponent()
   
    def InitializeComponent(self):
        self.SuspendLayout()
        #
        #Form8
        #
        self.ClientSize = System.Drawing.Size(284, 261)
        self.Name = "Form8"
        self.Text = "Form8"
        self.ResumeLayout(False)

win_obj = Form8()
OUT = WrappNetObj(win_obj)
```

![內部物件](../../.gitbook/assets/inner-object.png)

![沒有內部物件](../../.gitbook/assets/no-inner-object.png)

### 缺少錯誤行號

在極少數的情況下，Python 節點錯誤訊息中的錯誤行號可能會消失。

以下是等待修正時的一些解決方法：

使用 _traceback_ 資源庫實作一個 try-except 區塊並列印出錯誤。
使用 _logger_ 實作一個 try-except 區塊並寫入錯誤。
實作一個除錯工具，例如使用 _sys.settrace()_。

**結論**
PythonNet3 已經確立自身的地位，不僅成為當前的標準，更是 Dynamo 開發領域唯一可持續發展的途徑。 
