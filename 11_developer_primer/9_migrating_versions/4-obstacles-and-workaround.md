# Obstáculos encontrados con PythonNet3 y soluciones alternativas

### Propiedades de tipo "Indexer"

Las propiedades de tipo "Indexer" (como el acceso a _Space_ en la API de Revit) ya no se gestionan directamente mediante la sintaxis de corchetes. El indexador se debe reemplazar por el método _get_ correspondiente.

**Ejemplo:**

**Código anterior:**

```py 
space = elem.Space[phase]
```
**Nuevo código:**
```py
space = elem.get_Space(phase)
```
### Error en la colección de conjuntos de Python
El método _set()_ de la colección de Python no admite objetos de tipo _ElementId.InvalidId_.

**Soluciones alternativas**
- Filtre los ID no válidos al compilar _set()_.
- Use la clase .NET _HashSet<T>.

**Ejemplo (filtrado):**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### Instrucción "with" en objetos de .NET

El uso de la palabra clave _with_ en objetos de .NET (que implementan la interfaz _IDisposable_) genera actualmente un error con PythonNet3, a diferencia de IronPython.

**Solución alternativa:** Cree un administrador de contexto personalizado para gestionar explícitamente el método _Dispose()_.

**Ejemplo (Administrador de contexto personalizado CManager):**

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
### Objetos de .NET que se heredan de una interfaz
En el caso de los objetos que se heredan de una interfaz de .NET, puede ser necesario realizar una conversión del objeto a esa interfaz para poder utilizar los métodos heredados.

**Ejemplo (llamada a _BeginInit()_ en un _PictureBox_):**

En el ejemplo que aparece a continuación, encontrará la sintaxis de PythonNet para realizar una conversión explícita a una interfaz de .NET.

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

Por lo tanto, la línea __System.ComponentModel.ISupportInitialize(self.pictureBox1).BeginInit()_ es una llamada a un método en una interfaz explícita:

- "Convierte" (o, mejor dicho, accede) al objeto _self._pictureBox1_ a través de su implementación de la interfaz _ISupportInitialize_.
- A continuación, llama al método _BeginInit()_ de esta interfaz.

### Se pierden atributos en instancias de clase .NET al asignar a _OUT_

El empaquetador de Dynamo puede eliminar los atributos de las instancias de clase de Python derivadas de una clase .NET al asignarlas a la variable _OUT_.

**Solución alternativa**:

Ajuste el objeto .NET en una clase de Python sencilla antes de asignarlo a _OUT_.

**Ejemplo**:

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

![objeto interior](../../.gitbook/assets/inner-object.png)

![ningún objeto interior](../../.gitbook/assets/no-inner-object.png)

### Falta la línea de error

En casos excepcionales, es posible que falte el número de línea de error en el mensaje de error del nodo de Python.

A continuación, le ofrecemos algunas soluciones mientras se espera una corrección:

Implemente un bloque "try-except" con la biblioteca _traceback_ e imprima el error.
Implemente un bloque "try-except" con un _registrador_ y anote el error.
Implemente un depurador, por ejemplo, mediante _sys.settrace()_.

**Conclusión**
PythonNet3 se establece no solo como el estándar actual, sino como la única vía sostenible para el desarrollo en Dynamo. 
