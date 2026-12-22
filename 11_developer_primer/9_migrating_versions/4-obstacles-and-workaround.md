# Problemi riscontrati con PythonNet3 e soluzioni alternative

### Proprietà di tipo "Indexer"

Le proprietà di tipo "Indexer" (come l'accesso a _Space_ nell’API di Revit) non vengono più gestite direttamente con la sintassi tra parentesi. L'indicizzatore deve essere sostituito dal metodo _get_ corrispondente.

**Esempio:**

**Codice vecchio:**

```py 
space = elem.Space[phase]
```
**Codice nuovo:**
```py
space = elem.get_Space(phase)
```
### Errore nella raccolta Python set
La raccolta Python _set()_ non accetta oggetti di tipo _ElementId.InvalidId_.

**Soluzioni alternative:**
- Filtrare gli ID non validi durante la compilazione di _set()_.
- Utilizzare la classe .NET _HashSet<T>.

**Esempio (filtro):**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### Istruzione "with" negli oggetti .NET

L'utilizzo della parola chiave _with_ negli oggetti .NET (che implementano l'interfaccia _IDisposable_) attualmente genera un errore con PythonNet3, a differenza di IronPython.

**Soluzione alternativa:** creare un context manager personalizzato per gestire in modo esplicito il metodo _Dispose()_.

**Esempio (context manager personalizzato CManager):**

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
### Oggetti .NET ereditati da un'interfaccia
Nel caso di oggetti ereditati da un'interfaccia .NET, potrebbe essere necessario eseguire il cast (conversione) dell'oggetto in tale interfaccia per poter utilizzare i metodi ereditati.

**Esempio (chiamata _BeginInit()_ in _PictureBox_):**

Nell'esempio riportato di seguito è illustrata la sintassi di PythonNet per eseguire il cast esplicito in un'interfaccia .NET.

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

La riga _System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()_ è quindi una chiamata ad un metodo in un'interfaccia esplicita:

- Esegue il cast (o, per meglio dire, accede) dell'oggetto _self._pictureBox1_ tramite l'implementazione dell'interfaccia _ISupportInitialize_.
- Chiama quindi il metodo _BeginInit()_ di questa interfaccia.

### Attributi persi nelle istanze delle classi .NET durante l'assegnazione ad _OUT_

Le istanze delle classi Python derivate da una classe .NET potrebbero essere private dei propri attributi da DynamoWrapper al momento dell'assegnazione alla variabile _OUT_.

**Soluzione alternativa**:

Eseguire il wrapping dell'oggetto .NET in una semplice classe di Python prima di assegnarlo a _OUT_.

**Esempio**:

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

![Oggetto interno](../../.gitbook/assets/inner-object.png)

![Nessun oggetto interno](../../.gitbook/assets/no-inner-object.png)

### Riga di errore mancante

In rari casi, il numero della riga di errore nel messaggio di errore del nodo Python potrebbe non essere presente.

Di seguito sono riportate alcune soluzioni in attesa di una correzione:

Implementare un blocco try-except con la libreria _traceback_ e stampare l'errore.
Implementare un blocco try-except con un _logger_ e scrivere l'errore.
Implementare un debugger, ad esempio, utilizzando _sys.settrace()_.

**Conclusione**
PythonNet3 si afferma non solo come lo standard attuale, ma anche come l'unica strada sostenibile per lo sviluppo in Dynamo. 
