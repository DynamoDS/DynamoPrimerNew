# Migrace z prostředí CPython3 (PythonNet2.5) na modul PythonNet3

Tato migrace je jednodušší, ale zahrnuje zásadní změny ve správě typů .NET.

**Samozřejmě je třeba vzít v úvahu vše, co bylo zmíněno v předchozí části.**

Cílem rozhraní PythonNet3 je přiblížit prostředí „Python v aplikaci Dynamo“ prostředí nabízenému nástrojem IronPython a zároveň využít ekosystém CPython (NumPy, Pandas atd.). Jedná se o průmyslový standard pro interoperabilitu jazyků Python/.NET.

# Hlavní výhody a vylepšení

| **Funkce**   | **PythonNet3(Python 3.7+/Python.NET v3)**     | **Komentáře**       |   
| -------------- | -------------------------------|----------------------- | 
| **CPython Ecosystem** | Výborný přístup k celému modernímu ekosystému PyPI (NumPy, Pandas atd.).|| 
| **Mechanismus kolekcí .NET** | Automatický převod je odstraněn. Objekt je „zobrazením“ kolekce .NET bez kopírování dat, což zvyšuje výkon. Implementují však standardní rozhraní kolekcí jazyka Python _collections.abc_.|| 
| **IEnumerable** | PyObject teď kromě IEnumerable implementuje IEnumerable<T> . Byla opravena chyba, při které byly všechny instance třídy .NET považovány za iterovatelné.
(příklad: _hasattr(pyObject, „__iter___“) )|| 
|**LINQ** | Možnost používat rozšíření metod LINQ na _IEnumerable<T>_.|Funkce aplikace Dynamo| 
| **Přetížení metody** |Byla vylepšena podpora, včetně metod s parametry obecného typu (<T>).|| 
| **Operátory jazyka C#** |Binární a unární aritmetické operátory jazyka Python nyní volají odpovídající metody operátorů jazyka C#.|| 
| **Rozhraní třídy .NET** |Byla zjednodušena podpora rozhraní třídy .NET.|Funkce aplikace Dynamo| 
| **Parametry ref nebo out** | Nyní můžete přetížit metody .NET v jazyce Python, které používají parametry _ref_ a _out_. Chcete-li to provést, je nutné vrátit hodnoty ​​těchto upravených parametrů jako řazené kolekce členů.|| 
| **Aritmetické operátory jazyka C#** | Binární a unární aritmetické operátory jazyka Python nyní volají odpovídající metody operátorů jazyka C#.|| 
| **Dědictví a stavitelé** | Pokud přetížíte metodu __init__ typu .NET v jazyce Python, je nyní nutné explicitně volat konstruktor základní třídy pomocí _super().__init___(…).|| 
| **Převody výčtů** | Implicitní převod mezi výčty jazyka C# a celými čísly jazyka Python je zakázán. Nyní je nutné použít členy výčtu (například_MonEnum.Option_ ). _Kromě toho metoda .NET **Enum.Value.ToString()** nyní vrací název hodnoty místo jejího celého čísla._|podobně jako IronPython|

# Podrobnosti k některým bodům
### Implementace rozhraní tříd .NET
V CPython3 (PythonNet2.5) není možné snadno používat rozhraní třídy .NET. To je nyní opraveno pomocí Dynamo_PythonNet3.

Poznámky:

- Třída jazyka Python, která je odvozena od třídy .NET, musí mít atribut __namespace__
- Třída _Custom_FamilyOption_ obsahuje příklad s parametry _ref_ a _out_ které se vracejí jako řazená kolekce členů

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

### Žádný převod kolekcí a polí .NET

To je hlavní změna oproti CPython3 (PythonNet 2.5), který prováděl automatický implicitní převod.

Pomocí PythonNet3:

> 1. Automatický převod je odstraněn.
> 2. Kolekce a pole .NET teď implementují standardní rozhraní kolekcí Python (collections.abc).
> 3. Objekt .NET se chová jako „zobrazení“, což je efektivní, protože nedochází ke kopírování dat.
> 4. Metody .NET, jako je LINQ, můžete použít přímo na tyto objekty.
> 5. Chcete-li použít metody specifické pro seznamy v jazyce Python (jako je append()) nebo indexování závorek, je vyžadován explicitní převod pomocí seznamu().

**Důsledky pro indexování IEnumerable<T>:**

Přímé indexování _[index]_ není možné u typů _IEnumerable_ vrácených určitými metodami.

Zde je příklad s jazykem PythonNet3, kde nelze použít indexování, protože metoda _face.ToProtoType()_ vrátí IEnumerable a ne IList<T>.

**Starý (nebo nesprávný) kód:**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**Nový kód (pomocí LINQ nebo převodu):**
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

Informace:

- Při předávání funkce lambda jako parametru funkce musí být explicitně převedena, například na _System.Func[<input_type>, <output_type>]_.
- Některé knihovny rozšíření stále nefungují, například _DataTableExtensions_.

**Příklad použití metod rozšíření LINQ**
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
