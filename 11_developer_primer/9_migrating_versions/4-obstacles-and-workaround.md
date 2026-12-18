# 使用 PythonNet3 时遇到的障碍及解决方法

### “索引器”类型的特性

“索引器”类型的特性（如在 Revit API 中访问_空间_）不再直接使用方括号语法处理。索引器必须替换为相应的 _get_ 方法。

**示例：**

**旧代码：**

```py 
space = elem.Space[phase]
```
**新代码：**
```py
space = elem.get_Space(phase)
```
### Python set 集合出错
Python 集合 _set()_ 不接受 _ElementId.InvalidId_ 类型的对象。

**解决方法：**
- 构建 _set()_ 时过滤无效 ID
- 使用 .NET 类 _HashSet<T>

**示例（过滤）：**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### 对 .NET 对象的“with”声明

与 IronPython 不同，在 .NET 对象（实现 _IDisposable_ 接口）上使用关键字 _with_ 目前在 PythonNet3 中会引发错误。

**解决方法：**构建自定义上下文管理器以显式处理方法 _Dispose()_。

**示例（自定义上下文管理器 CManager）：**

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
### 继承自接口的 .NET 对象
对于继承自 .NET 接口的对象，可能需要将对象转换为该接口才能使用继承的方法。

**示例（在 _PictureBox_ 上调用 _BeginInit()_）：**

在下面的示例中，您将找到用于执行显式强制转换为 .NET 接口的 PythonNet 语法。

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

因此，_System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()_ 这一行是对显式接口的方法调用：

- 它通过其对接口 _ISupportInitialize_ 的实现，“强制转换”（更确切地说，是访问）对象 _self._pictureBox1_。
- 然后，它调用此接口的方法 _BeginInit()_。

### 赋值给 _OUT_ 时 .NET 类实例上的属性丢失

对于派生自 .NET 类的 Python 类实例，在将其属性指定给变量 _OUT_ 时，其属性可能会被 Dynamo 包裹器移除。

**解决方法**：

在将 .NET 对象指定给 _OUT_ 之前，将其包装在一个简单的 Python 类中。

**示例**：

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

![内部对象](../../.gitbook/assets/inner-object.png)

![没有内部对象](../../.gitbook/assets/no-inner-object.png)

### 缺少错误行

在极少数情况下，Python 节点错误消息中的错误行号可能会缺失。

在等待修复期间，可以使用以下解决方案：

使用 _traceback_ 库实现 try-except 块并输出错误。
使用 _logger_ 实现 try-except 块并写入错误。
例如，使用 _sys.settrace()_ 实现调试器。

**结论**
PythonNet3 不仅成为当前标准，而且成为 Dynamo 中唯一可持续的发展途径。 
