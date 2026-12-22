# PythonNet3에서 발생한 문제와 해결 방법

### “Indexer” 유형의 특성

“Indexer” 유형의 특성(예: Revit API의 _Space_에 대한 액세스)은 더 이상 괄호 구문으로 직접 처리되지 않습니다. 인덱서는 해당 _get_ 메서드로 대체해야 합니다.

**예:**

**이전 코드:**

```py 
space = elem.Space[phase]
```
**새 코드:**
```py
space = elem.get_Space(phase)
```
### Python 세트 컬렉션의 오류
Python 컬렉션 _set()_는 _ElementId.InvalidId_ 유형의 객체를 허용하지 않습니다.

**해결 방법:**
- _set()_를 작성할 때 잘못된 ID 필터링
- .NET 클래스 _HashSet<T> 사용

**예(필터링):**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### .NET 객체에 대한 "with" 문

현재 .NET 객체(인터페이스 _IDisposable_을 구현하는 객체)에서 키워드 _with_를 사용하면 IronPython과 달리 PythonNet3에서는 오류가 발생합니다.

**해결 방법:** 사용자 컨텍스트 관리자를 빌드하여 _Dispose()_ 메서드를 명시적으로 처리합니다.

**예(사용자 컨텍스트 관리자 CManager):**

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
### 인터페이스에서 상속되는 .NET 객체
.NET 인터페이스에서 상속되는 객체의 경우 상속된 메서드를 사용하려면 객체를 해당 인터페이스로 캐스팅(변환)해야 할 수 있습니다.

**예(_PictureBox_에서 _BeginInit()_ 호출):**

아래 예에서는 .NET 인터페이스에 대한 명시적 캐스팅을 수행하는 PythonNet 구문을 찾을 수 있습니다.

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

따라서 _System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()_ 행은 명시적 인터페이스에 대한 메서드 호출입니다.

- 이 메서드는 인터페이스 _ISupportInitialize_의 해당 구현을 통해 객체 _self._pictureBox1_을 “캐스팅”(또는 액세스)합니다.
- 그런 다음, 이 인터페이스의 _BeginInit()_ 메서드를 호출합니다

### _OUT_에 지정할 때 .NET 클래스 인스턴스에서 속성이 손실됩니다.

.NET 클래스에서 파생된 Python 클래스 인스턴스는 변수 _OUT_에 지정할 때 Dynamo 래퍼에 의해 해당 속성이 제거될 수 있습니다.

**해결 방법**:

.NET 객체를 _OUT_에 지정하기 전에 간단한 Python 클래스에 래핑합니다.

**예**:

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

![내부 객체](../../.gitbook/assets/inner-object.png)

![내부 객체 없음](../../.gitbook/assets/no-inner-object.png)

### 오류 행 누락

드문 경우지만 Python 노드 오류 메시지의 오류 행 번호가 누락될 수 있습니다.

다음은 수정 사항을 기다리는 동안 사용할 수 있는 몇 가지 해결 방법입니다.

_traceback_ 라이브러리를 사용하여 try-except 블록을 구현하고 오류를 출력합니다.
_logger_를 사용하여 try-except 블록을 구현하고 오류를 기록합니다.
예를 들어 _sys.settrace()_를 사용하여 디버거를 구현합니다.

**결론**
PythonNet3는 현재 표준으로 사용될 뿐만 아니라 Dynamo의 개발을 위한 유일한 지속 가능한 경로로도 활용되고 있습니다. 
