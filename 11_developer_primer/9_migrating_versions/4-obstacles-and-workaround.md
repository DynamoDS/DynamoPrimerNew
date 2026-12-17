# Obstacles rencontrés avec PythonNet3 et solutions de contournement

### Propriétés de type « indexeur »

Les propriétés de type « indexeur » (comme l’accès à _Space_ dans l’API Revit) ne sont plus gérées directement avec la syntaxe à crochets. L’indexeur doit être remplacé par la méthode _get_ correspondante.

**Exemple :**

**Ancien code :**

```py 
space = elem.Space[phase]
```
**Nouveau code :**
```py
space = elem.get_Space(phase)
```
### Erreur avec la collection set de Python
La collection Python _set()_ n’accepte pas les objets de type _ElementId.InvalidId_.

**Solutions de contournement :**
- Filtrer les ID non valides lors de la création du _set()_
- Utiliser la classe .NET _HashSet<T>

**Exemple (filtrage) :**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### Instruction « with » sur les objets .NET

L’utilisation du mot-clé _with_ sur des objets .NET (qui implémentent l’interface _IDisposable_) génère actuellement une erreur avec PythonNet3, ce qui n’est pas le cas avec IronPython.

**Solution de contournement :** créez un gestionnaire de contexte personnalisé pour gérer explicitement l’appel de la méthode _Dispose()_.

**Exemple (gestionnaire de contexte personnalisé CManager) :**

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
### Objets .NET qui héritent d’une interface
Lorsqu’un objet hérite d’une interface .NET, il peut être nécessaire de le convertir (cast) vers cette interface pour utiliser les méthodes héritées.

**Exemple (appel de _BeginInit()_ sur une _PictureBox_) :**

L’exemple ci-dessous présente la syntaxe PythonNet qui permet d’effectuer une conversion de type (cast) explicite vers une interface .NET.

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

La ligne _System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()_ est donc un appel de méthode sur une interface explicite :

- Elle « convertit » l’objet _self._pictureBox1_ (ou plutôt, elle y accède) par l’intermédiaire de son implémentation de l’interface _ISupportInitialize_.
- Elle appelle ensuite la méthode _BeginInit()_ de cette interface

### Perte d’attributs sur les instances de classes .NET lors de l’affectation à _OUT_

Le wrapper Dynamo peut supprimer les attributs des instances de classes Python dérivées d’une classe .NET lorsque ces instances sont affectées à la variable _OUT_.

**Solution de contournement** :

Encapsulez l’objet .NET dans une classe Python simple avant de l’affecter à _OUT_.

**Exemple** :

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

![objet interne](../../.gitbook/assets/inner-object.png)

![sans objet interne](../../.gitbook/assets/no-inner-object.png)

### Absence du numéro de la ligne en erreur

Dans de rares cas, le numéro de la ligne en erreur ne figure pas dans le message d’erreur du nœud Python.

Voici quelques solutions en attendant un correctif :

Implémentez un bloc try-except avec la bibliothèque _traceback_ et affichez l’erreur.
Implémentez un bloc try-except avec un _logger_ et consignez l’erreur.
Implémentez un débogueur, p. ex. à l’aide de _sys.settrace()_.

**Conclusion**
PythonNet3 s’impose non seulement comme la référence actuelle, mais aussi comme la seule voie viable à long terme pour le développement dans Dynamo. 
