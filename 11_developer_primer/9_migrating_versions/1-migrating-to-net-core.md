# Migration de .NET Framework 4.x vers .NET Core
PythonNet3 est disponible à partir de Revit 2025 sous forme de package (appelé PythonNet3 Engine) et s’exécute donc sous .NET 8+ (Core), et non plus sous .NET Framework 4.x. Ce changement a des conséquences importantes pour l’interopérabilité et certaines API.

Voici quelques exemples courants :

## Accès au Global Assembly Cache (GAC)

Il est désormais impossible d’utiliser directement les « assemblages » présents dans le GAC de Windows (comme _Excel Interop_ ou _Word Interop_).

**Solution :** envisagez de migrer vers des solutions Python natives telles qu’_openpyxl_, ou vers le _SDK OpenXML_. Si vous devez absolument utiliser Excel Interop, créez une instance et utilisez la **réflexion .NET** pour interagir avec elle.

**Exemple d’utilisation de la réflexion pour Excel Interop (extrait) :**
```python
import clr
import sys
import System
from System import Array
from System.Collections.Generic import List, Dictionary, IDictionary

clr.AddReference("System.Reflection")
from System.Reflection import BindingFlags

from System.Runtime.InteropServices import Marshal

clr.AddReference("System.Core")
clr.ImportExtensions(System.Linq)

xls_filePath = IN[0]
xls_SheetName = IN[1]
dict_values = {}

systemType = System.Type.GetTypeFromProgID("Excel.Application", True)
try:
    ex = System.Activator.CreateInstance(systemType)
except:
    methodCreate = next((m for m in clr.GetClrType(System.Activator)\
            .GetMethods() if "CreateInstance(System.Type)" in m.ToString()), None)
    ex = methodCreate.Invoke(None, (systemType, ))

ex.Visible = False
workbooks = ex.GetType().InvokeMember("Workbooks", BindingFlags.GetProperty ,None, ex, None)
workbook = workbooks.GetType().InvokeMember("Open", BindingFlags.InvokeMethod , None, workbooks, (xls_filePath, )) 
worksheets = workbook.GetType().InvokeMember("Worksheets", BindingFlags.GetProperty ,None, workbook, None)

ws = worksheets.GetType().InvokeMember("Item", BindingFlags.GetProperty ,None, worksheets, (xls_SheetName,))

```

# Changements de méthodes et d’espaces de noms
Certaines technologies propres à Windows ou obsolètes ont été supprimées ou remplacées par de nouvelles implémentations, dotées de nouveaux espaces de noms.

### Accès aux objets COM
La méthode Marshal.GetActiveObject(), qui permettait d’obtenir l’instance COM en cours d’exécution d’un objet donné, n’est plus disponible.

**Solutions :**

 1. Utilisez _BindToMoniker_ si vous connaissez le chemin d’accès au fichier en cours d’utilisation.
 2. Codez une bibliothèque en C# à l’aide de la structure de classe _Marshal.GetActiveObject()_
**Exemple d’utilisation de** _BindToMoniker_ :

```python
import clr
import os
import time
import System

clr.AddReference("System.Reflection")
from System.Reflection import BindingFlags

clr.AddReference("AcMgd")
clr.AddReference("AcCoreMgd")
clr.AddReference("Autodesk.AutoCAD.Interop")

from System import *

from Autodesk.AutoCAD.Runtime import *
from Autodesk.AutoCAD.ApplicationServices import *
from Autodesk.AutoCAD.Interop import *
from Autodesk.AutoCAD.ApplicationServices import Application as acapp

changeViewCommand = "_VIEW "

adoc = Application.DocumentManager.MdiActiveDocument
currentFileName = adoc.Name
print(currentFileName)
com_doc = System.Runtime.InteropServices.Marshal.BindToMoniker(currentFileName)
args = System.Array[System.Object]([changeViewCommand])
com_doc.GetType().InvokeMember("SendCommand", BindingFlags.InvokeMethod, None, com_doc, args)

OUT = True
```