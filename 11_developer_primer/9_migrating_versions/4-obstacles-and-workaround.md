# Сложности, возникающие при использовании PythonNet3, и способы их решения

### Свойства типа Indexer

Свойства типа Indexer (например, доступ к _Space_ в Revit API) больше не обрабатываются напрямую через синтаксис квадратных скобок. Индексатор должен быть заменен соответствующим методом _get_.

**Пример**

**Старый код:**

```py 
space = elem.Space[phase]
```
**Новый код:**
```py
space = elem.get_Space(phase)
```
### Ошибка в Python-коллекции set
Коллекция Python _set()_ не принимает объекты типа _ElementId.InvalidId_.

**Временные решения:**
- отфильтруйте недопустимые идентификаторы при компиляции _set()_;
- используйте класс .NET _HashSet<T>.

**Пример (фильтрация):**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### Инструкция with для объектов .NET

Использование ключевого слова _with_ для объектов .NET (которые реализуют интерфейс _IDisposable_) в настоящее время приводит к ошибке в PythonNet3, в отличие от IronPython.

**Временное решение:** создайте особый диспетчер контекста для обработки метода _Dispose()_ в явном виде.

**Пример (особый диспетчер контекста CManager):**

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
### Наследование объектов .NET от интерфейса
В случае с объектами, которые наследуют от интерфейса .NET, может потребоваться привести (преобразовать) объект к данному интерфейсу для использования унаследованных методов.

**Пример (вызов _BeginInit()_ для _PictureBox_):**

В приведенном ниже примере синтаксис PythonNet позволяет выполнить явное приведение к интерфейсу .NET.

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

Таким образом, строка _System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()_ является вызовом метода в явном интерфейсе:

- Она выполняет приведение объекта _self._pictureBox1_ (а точнее, получает к нему доступ) через свою реализацию интерфейса _ISupportInitialize_.
- Затем она вызывает метод _BeginInit()_ этого интерфейса.

### Потеря атрибутов экземпляров класса .NET при назначении в _OUT_

Атрибуты экземпляров классов Python, производных от класса .NET, могут быть удалены оболочкой Dynamo при назначении их переменной _OUT_.

**Временное решение:**

Используйте простой класс Python в качестве оболочки для объекта .NET, прежде чем назначать этот объект в _OUT_.

**Пример**:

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

![внутренний объект](../../.gitbook/assets/inner-object.png)

![без внутреннего объекта](../../.gitbook/assets/no-inner-object.png)

### Отсутствие строки ошибки

В редких случаях в сообщении об ошибке узла Python может отсутствовать номер строки ошибки.

Вот несколько решений, пока ожидается исправление.

Реализуйте блок try-except с использованием библиотеки _traceback_ и распечатайте ошибку.
Реализуйте блок try-except с использованием _logger_ и запишите ошибку.
Реализуйте отладчик, например с использованием _sys.settrace()_.

**Заключение**
Движок PythonNet3 зарекомендовал себя не только как текущий стандарт, но и как единственный стабильный путь к дальнейшему развитию Dynamo. 
