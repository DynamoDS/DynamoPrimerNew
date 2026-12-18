# PythonNet3 で発生する障害と回避策

### タイプ「インデクサ」のプロパティ

タイプ「インデクサ」のプロパティ(Revit API の_スペース_へのアクセスなど)は、各括弧構文で直接処理できなくなりました。インデクサは、対応する _get_ メソッドに置き換える必要があります。

**サンプル**

**古いコード:**

```py 
space = elem.Space[phase]
```
**新しいコード:**
```py
space = elem.get_Space(phase)
```
### Python セット コレクションでのエラー
Python コレクション _set()_ は、タイプ _ElementId.InvalidId_ のオブジェクトを受け付けません。

**回避策:**
- _セット()_ を作成するときに無効な ID をフィルタする
- .NET クラス _HashSet<T>を使用する

**例(フィルタリング):**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### .NET オブジェクトの「with」ステートメント

(インタフェース _IDisposable_ を実装する).NET オブジェクトでキーワード _with_ を使用すると、IronPython とは異なり、現在の PythonNet3 ではエラーがスローされます。

**回避策:** メソッド _Dispose()_ を明示的に処理するカスタム コンテキスト マネージャを作成する。

**例(カスタム コンテキスト マネージャ CManager):**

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
### インタフェースから継承する .NET オブジェクト
.NET インタフェースから継承するオブジェクトの場合、継承されたメソッドを使用するには、そのインタフェースにオブジェクトをキャスト(変換)する必要がある場合があります。

**例(_PictureBox_ に対して _BeginInit()_ を呼び出す):**

次の例では、.NET インタフェースへの明示的なキャストを実行するための PythonNet 構文を確認できます。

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

_System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()_ は、明示的なインタフェースに対するメソッド呼び出しです。

- これは、インタフェース _ISupportInitialize_ の実装を介して、オブジェクト _self._pictureBox1_ を「キャスト」(正確には、アクセス)します。
- 次に、このインタフェースのメソッド _BeginInit()_ を呼び出します

### _OUT_ に代入する際、.NET クラス インスタンスで属性が失われる

.NET クラスから派生した Python クラス インスタンスは、変数 _OUT_ に代入する際、Dynamo ラッパーによって属性が削除されることがあります。

**回避策**:

.NET オブジェクトを、_OUT_ に代入する前に、単純な Python クラスでラップする。

**例**:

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

![内部オブジェクト](../../.gitbook/assets/inner-object.png)

![内部オブジェクトなし](../../.gitbook/assets/no-inner-object.png)

### エラー行番号の欠落

まれに、Python ノードのエラー メッセージに、エラーの行番号が表示されないことがあります。

修正を行われるまでの間は、以下の解決策をお試しください。

_traceback_ ライブラリを使用して try-except ブロックを実装し、エラーを出力します。
_logger_ を使用して try-except ブロックを実装し、エラーを書き込みます。
たとえば、_sys.settrace()_ を使用してデバッガを実装します。

**まとめ**
PythonNet3 は、現在の標準であるだけでなく、Dynamo における開発を持続的に進めていくための唯一の道筋となっています。 
