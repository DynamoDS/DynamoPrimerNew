# Překážky při používání modulu PythonNet3 a jejich řešení

### Vlastnosti typu „Indexer“

Vlastnosti typu „Indexer“ (například přístup k _Prostor_ v rozhraní API Revit) již nejsou zpracovány přímo pomocí syntaxe závorek. Indexer musí být nahrazen odpovídající metodou _get_.

**Příklad:**

**Starý kód:**

```py 
space = elem.Space[phase]
```
**Nový kód:**
```py
space = elem.get_Space(phase)
```
### Chyba v kolekci sad jazyka Python
Kolekce Python _set()_ nepřijímá objekty typu _ElementId.InvalidId_.

**Alternativní řešení:**
- Při budově _set()_ filtrovat neplatná ID
- Použití třídy .NET _HashSet<T>

**Příklad (filtrování):**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### Prohlášení „with“ u objektů .NET

Použití klíčového slova _with_ u objektů .NET (které implementují rozhraní _IDisposable_) v současné době způsobí chybu u metody PythonNet3, na rozdíl od metody IronPython.

**Dočasné řešení:** Vytvořte vlastního správce kontextu, který bude explicitně zpracovávat metodu _Dispose()_.

**Příklad (vlastní správce kontextu CManager):**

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
### Objekty .NET, které dědí z rozhraní
V případě objektů, které dědí z rozhraní .NET, může být nutné přetypovat (převést) objekt na toto rozhraní, aby bylo možné použít zděděné metody.

**Příklad (Vyvolání _BeginInit()_ na _PictureBox_):**

V následujícím příkladu najdete syntaxi PythonNet k provedení explicitního přetypování na rozhraní .NET.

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

Řádek _System.ComponentModel.ISupportInitialize(self._ pictureBox1). BeginInit()_ je proto vyvolání metody v explicitním rozhraní:

- „Vrhá“ (nebo spíše zpřístupňuje) objekt _self._pictureBox1_ prostřednictvím implementace rozhraní _ISupportInitialize_.
- Poté vyvolá metodu _BeginInit()_ tohoto rozhraní

### Atributy ztracené v instancích třídy .NET při přiřazování do _OUT_

Instance třídy Python odvozené ze třídy .NET mohou mít atributy odstraněné obálkou Dynamo při přiřazování k proměnné _OUT_.

**Dočasné řešení:**

Zabalte objekt .NET do jednoduché třídy jazyka Python před jeho přiřazením do _OUT_.

**Příklad**:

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

![Vnitřní objekt](../../.gitbook/assets/inner-object.png)

![žádný vnitřní objekt](../../.gitbook/assets/no-inner-object.png)

### Chybějící chybový řádek

V ojedinělých případech může chybět číslo řádku chyby v chybovém hlášení uzlu Python.

Zde je několik řešení během čekání na opravu:

Implementujte blok try-except s knihovnou _traceback_ a chybu vytiskněte.
Implementujte blok try-except s nástrojem _logger_ a napište chybu.
Implementujte ladicí program, například pomocí _sys.settrace()_.

**Shrnutí**
PythonNet3 se etabluje nejen jako aktuální norma, ale také jako jediná trvale udržitelná cesta pro vývoj aplikace Dynamo. 
