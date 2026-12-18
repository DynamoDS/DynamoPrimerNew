# Przeszkody występujące w przypadku korzystania z aparatu PythonNet3 i ich obejścia

### Właściwości typu Indexer

Właściwości typu Indexer (na przykład dostęp do klasy _Space_ w interfejsie API programu Revit) nie są już obsługiwane bezpośrednio za pomocą składni z nawiasami kwadratowymi. Indekser trzeba zastąpić odpowiednią metodę _get_.

**Przykład:**

**Stary kod:**

```py 
space = elem.Space[phase]
```
**Nowy kod:**
```py
space = elem.get_Space(phase)
```
### Błąd w kolekcji zestawu Python
Kolekcja Python _set()_ nie akceptuje obiektów typu _ElementId.InvalidId_.

**Obejścia:**
- Odfiltruj nieprawidłowe identyfikatory podczas konstruowania metody _set()_.
- Użyj klasy .NET _HashSet<T>.

**Przykład (filtrowanie):**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### Instrukcja „with” w obiektach .NET

Użycie słowa kluczowego _with_ w obiektach .NET (które implementują interfejs _IDisposable_) obecnie powoduje błąd w aparacie PythonNet3, w przeciwieństwie do aparatu IronPython.

**Obejście:** Utwórz niestandardowego menedżera kontekstu, aby jawnie obsługiwać metodę _Dispose()_.

**Przykład (niestandardowy menedżer kontekstu CManager):**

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
### Obiekty .NET dziedziczące z interfejsu
W przypadku obiektów dziedziczący z interfejsu .NET może być konieczne rzutowanie (przekonwertowanie) obiektu na ten interfejs, aby można było używać metod dziedziczonych.

**Przykład (wywołanie metody _BeginInit()_ na obiekcie _PictureBox_):**

Składnia PythonNet w poniższym przykładzie umożliwia jawne rzutowanie na interfejs .NET.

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

Wiersz _System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()_ jest zatem wywołaniem metody na jawnym interfejsie:

- Rzutuje obiekt _self._pictureBox1_ (uzyskuje dostęp do niego) przez implementację interfejsu _ISupportInitialize_.
- Następnie wywołuje metodę _BeginInit()_ tego interfejsu.

### Utrata atrybutów w wystąpieniach klas .NET podczas przypisywania do zmiennej _OUT_

Atrybuty wystąpień klas języka Python wywodzących się z klas .NET mogą zostać usunięte przez bibliotekę DynamoWrapper podczas przypisywania do zmiennej _OUT_.

**Obejście**:

Umieść obiekt .NET w prostej klasie Python przed przypisaniem go do zmiennej _OUT_.

**Przykład**:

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

![Obiekt wewnętrzny](../../.gitbook/assets/inner-object.png)

![Brak obiektu wewnętrznego](../../.gitbook/assets/no-inner-object.png)

### Brak wiersza błędu

W rzadkich przypadkach może brakować numeru wiersza błędu w komunikacie o błędzie węzła Python.

Oto kilka rozwiązań stosowanych, dopóki nie zostanie to poprawione:

Zaimplementuj blok try-except z biblioteką _traceback_ i wydrukuj błąd.
Zaimplementuj blok try-except za pomocą mechanizmu _logger_ i zapisz błąd.
Zaimplementuj debuger, na przykład używając metody _sys.settrace()_.

**Podsumowanie**
Aparat PythonNet3 nie tylko stanowi bieżący standard, ale zapewnia też jedyne przyszłościowe podejście do programowania w dodatku Dynamo. 
