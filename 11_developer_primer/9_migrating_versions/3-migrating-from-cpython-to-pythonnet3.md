# Migration de CPython3 (PythonNet2.5) vers PythonNet3

Cette migration est plus simple, mais implique des changements fondamentaux dans la gestion des types .NET.

**Bien entendu, tout ce qui a été mentionné dans la section précédente doit être pris en compte.**

PythonNet3 vise à rapprocher l’expérience « Python dans Dynamo » de celle qu’offre IronPython, tout en tirant parti de l’écosystème CPython (NumPy, Pandas, etc.). Il s’agit de la référence du secteur en matière d’interopérabilité entre Python et .NET.

# Principaux avantages et améliorations

| **Caractéristiques**   | **PythonNet3 (Python 3.7+/Python.NET v3)**     | **Commentaires**       |   
| -------------- | -------------------------------|----------------------- | 
| **Écosystème CPython** | Excellent accès à l’ensemble de l’écosystème PyPI moderne (NumPy, Pandas, etc.).|| 
| **Mécanisme des collections .NET** | La conversion automatique est supprimée. L’objet est une « vue » de la collection .NET, sans copie des données, ce qui améliore les performances. Les collections implémentent toutefois les interfaces de collection Python standard de _collections.abc_.|| 
| **IEnumerable** | PyObject implémente désormais IEnumerable en plus d’IEnumerable<T>. Correction d’un bogue à cause duquel toutes les instances de classes .NET étaient traitées comme des itérables.
(p. ex. _hasattr(pyObject, "__iter___"))|| 
|**LINQ** | Possibilité d’utiliser les méthodes d’extension LINQ sur _IEnumerable<T>_.|Fonctionnalité de Dynamo| 
| **Surcharge de méthodes** |La prise en charge a été améliorée, y compris pour les méthodes comportant des paramètres de type génériques (<T>).|| 
| **Opérateurs C#** |Les opérateurs arithmétiques binaires et unaires de Python appellent désormais les méthodes d’opérateurs C# correspondantes.|| 
| **Interfaces de classe .NET** |Prise en charge simplifiée des interfaces de classe .NET.|Fonctionnalité de Dynamo| 
| **Paramètres out ou ref** | Vous pouvez désormais surcharger en Python des méthodes .NET qui utilisent des paramètres _ref_ et _out_. Pour ce faire, vous devez renvoyer les valeurs ​​de ces paramètres modifiés sous forme de tuple.|| 
| **Opérateurs arithmétiques C#** | Les opérateurs arithmétiques binaires et unaires de Python appellent désormais les méthodes d’opérateurs C# correspondantes.|| 
| **Héritage et constructeurs** | Si vous surchargez en Python la méthode __init__ d’un type .NET, vous devez désormais appeler explicitement le constructeur de la classe de base à l’aide de _super().__init___(...).|| 
| **Conversions d’énumérations** | La conversion implicite entre les énumérations C# et les entiers Python est désactivée. Vous devez désormais utiliser les membres de l’énumération (p. ex. _MonEnum.Option_). _En outre, la méthode .NET **Enum.Value.ToString()** renvoie désormais le nom de la valeur, et non plus l’entier correspondant._|comme avec IronPython|

# Précisions sur certains points
### Implémentation des interfaces de classe .NET
CPython3 (PythonNet2.5) ne permet pas d’utiliser facilement les interfaces de classe .NET. Ce problème est désormais résolu avec Dynamo_PythonNet3.

Remarques :

- Une classe Python dérivée d’une classe .NET doit avoir l’attribut __namespace__
- La classe _Custom_FamilyOption_ contient un exemple avec des paramètres _ref_ et _out_ renvoyés sous forme de tuple

```py
class Custom_SelectionElem(ISelectionFilter):
    __namespace__ = "SelectionNameSpace_tEfYX0DHE"
    
    def __init__(self, bic):
        super().__init__() # necessary  if you override the __init__ method
        self.bic = bic
       
    def AllowElement(self, e):
        if e.Category.Id == ElementId(self.bic):
            return True
        else:
            return False
    def AllowReference(self, ref, point):
        return True



class Custom_FamilyOption(IFamilyLoadOptions) :
    __namespace__ = "FamilyOptionNameSpace_tEfYX0DHE"

    def __init__(self):
        super().__init__() # necessary  if you override the __init__ method
       
    def OnFamilyFound(self, familyInUse, _overwriteParameterValues):
        overwriteParameterValues = True
        return (True, overwriteParameterValues)

    def OnSharedFamilyFound(self, sharedFamily, familyInUse, source, _overwriteParameterValues):
        overwriteParameterValues = True     
        return (True, overwriteParameterValues)
```

### Absence de conversion des collections et des tableaux .NET

C’est le principal changement par rapport à CPython3 (PythonNet 2.5), qui effectuait une conversion implicite automatique.

Avec PythonNet3 :

> 1. La conversion automatique est supprimée.
> 2. Les collections et les tableaux .NET implémentent désormais les interfaces de collection Python standard (collections.abc).
> 3. L’objet .NET se comporte comme une « vue », ce qui est efficace, car aucune donnée n’est copiée.
> 4. Vous pouvez utiliser directement sur ces objets des méthodes .NET, comme celles de LINQ.
> 5. Pour utiliser des méthodes propres aux listes Python (comme append()) ou l’indexation par crochets, il faut effectuer une conversion explicite à l’aide de list().

**Conséquences sur l’indexation d’IEnumerable<T> :**

L’indexation directe _[index]_ est impossible sur les types _IEnumerable_ renvoyés par certaines méthodes.

Voici un exemple avec PythonNet3 dans lequel l’indexation ne peut pas être utilisée, car la méthode _face.ToProtoType()_ renvoie un IEnumerable, et non un IList<T>.

**Ancien code (ou code incorrect) :**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**Nouveau code (avec LINQ ou une conversion) :**
```python
clr.AddReference("System.Core")
clr.ImportExtensions(System.Linq)

element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can use LINQ
ds_surface = face.ToProtoType().First() 

# OR convert to python list
# ToProtoType() on Revit face return an IEnumerable so we need convert to python list to user indexer
ds_surface = list(face.ToProtoType())[0] 
OUT = ds_surface
```

### LINQ

Conseil :

- Une fonction lambda transmise en paramètre à une fonction doit être convertie explicitement, p. ex. en _System.Func[<input_type>, <output_type>]_.
- Certaines bibliothèques d’extensions, comme _DataTableExtensions_, ne fonctionnent toujours pas.

**Exemple d’utilisation des méthodes d’extension LINQ**
```python
import sys
import clr
import System
from System.Collections.Generic import List, IList

clr.AddReference("System.Reflection")
from System.Reflection import Assembly

clr.AddReference('RevitAPI')
import Autodesk
from Autodesk.Revit.DB import *
import Autodesk.Revit.DB as DB


clr.AddReference('RevitServices')
import RevitServices
from RevitServices.Persistence import DocumentManager
doc = DocumentManager.Instance.CurrentDBDocument

clr.AddReference("System.Core")
clr.ImportExtensions(System.Linq)

resultB = FilteredElementCollector(doc).OfClass(FamilySymbol).WhereElementIsElementType()\
            .Where(System.Func[DB.Element, System.Boolean](lambda e_type : "E1" in e_type.Name))\
            .ToList()
           
resultC = FilteredElementCollector(doc).OfClass(FamilySymbol).WhereElementIsElementType()\
            .FirstOrDefault(System.Func[DB.Element, System.Boolean](lambda e_type : "E1" in e_type.Name))
           
resultD = FilteredElementCollector(doc).OfClass(FamilySymbol).WhereElementIsElementType()\
            .FirstOrDefault(System.Func[DB.Element, System.Boolean](lambda e_type : "E12" in e_type.Name))
           
resultGroup = FilteredElementCollector(doc).OfClass(FamilySymbol).WhereElementIsElementType()\
            .GroupBy[DB.Element, System.String](System.Func[DB.Element, System.String](lambda e_type :  e_type.Name))\
            .Select[System.Object, System.Object](System.Func[System.Object, System.Object](lambda x : x.ToList()))
           
           
assemblies = System.AppDomain.CurrentDomain.GetAssemblies()
assemblies_name = assemblies\
    .OrderBy[Assembly, System.String](System.Func[Assembly, System.String](lambda x : x.GetName().Name))\
    .Select[Assembly, System.String](System.Func[Assembly, System.Int32, System.String](lambda asm, index : f"{index + 1} : {asm.GetName().Name}"))
           
print(assemblies_name.GetType())
OUT = resultB.ToList(), resultC, resultD, resultGroup.ToList(), assemblies_name
```
