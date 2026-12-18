# Migracja z aparatu języka CPython3 (PythonNet2.5) do aparatu PythonNet3

Ta migracja jest prostsza, ale obejmuje fundamentalne zmiany w zarządzaniu typami .NET.

**Oczywiście należy wziąć pod uwagę wszystko, o czym mowa w poprzedniej sekcji.**

Aparat PythonNet3 ma na celu przybliżenie działania języka Python w dodatku Dynamo do tego oferowanego przez aparat IronPython w połączeniu z wykorzystaniem ekosystemu CPython (NumPy, Pandas itp.). Jest to standard branżowy w zakresie zgodności operacyjnej technologii Python i .NET.

# Główne korzyści i ulepszenia

| **Funkcje**   | **PythonNet3 (Python 3.7 i nowsze wersje, Python.NET 3)**     | **Komentarze**       |   
| -------------- | -------------------------------|----------------------- | 
| **Ekosystem CPython** | Zapewnia doskonały dostęp do całego nowoczesnego ekosystemu PyPI (NumPy, Pandas itp.).|| 
| **Mechanizm kolekcji .NET** | Usunięto automatyczną konwersję. Obiekt jest widokiem kolekcji .NET bez kopiowania danych, co poprawia wydajność. Są jednak implementowane standardowe interfejsy kolekcji języka Python _collections.abc_.|| 
| **IEnumerable** | Obiekty języka Python implementują teraz interfejs IEnumerable dodatkowo do interfejsu IEnumerable<T>. Usunięto błąd powodujący, że wszystkie wystąpienia klasy .NET były traktowane jako Iterable (możliwe do iteracji).
(Przykład: _hasattr(pyObject, "__iter___").|| 
|**LINQ** | Istnieje możliwość używania rozszerzeń metod LINQ w interfejsie _IEnumerable<T>_.|Funkcja dodatku Dynamo| 
| **Przeciążanie metod** |Poprawiono obsługę m.in. metod z ogólnymi parametrami typu (<T>).|| 
| **Operatory C#** |Binarne i jednoargumentowe operatory arytmetyczne języka Python wywołują teraz odpowiednie metody operatorów języka C#.|| 
| **Interfejsy klas .NET** |Uproszczono obsługę interfejsów klas .NET.|Funkcja dodatku Dynamo| 
| **Parametry wyjściowe lub odniesienia** | Teraz można przeciążać metody platformy .NET w języku Python, które używają parametrów _ref_ i _out_. Aby to zrobić, należy zwrócić wartości ​​tych zmodyfikowanych parametrów jako krotki.|| 
| **Operatory arytmetyczne C#** | Binarne i jednoargumentowe operatory arytmetyczne języka Python wywołują teraz odpowiednie metody operatorów języka C#.|| 
| **Dziedziczenie i konstruktory** | W przypadku przeciążenia metody __init__ typu .NET w języku Python należy teraz jawnie wywołać konstruktor klasy bazowej za pomocą metody _super().__init___(...).|| 
| **Konwersje wyliczeń** | Niejawna konwersja między wyliczeniami języka C# a liczbami całkowitymi języka Python jest wyłączona. Należy teraz używać elementów wyliczeniowych (np._MonEnum.Option_ ). _Ponadto metoda .NET **Enum.Value.ToString()** zwraca teraz nazwę wartości zamiast jej liczby całkowitej._|Podobnie do aparatu IronPython|

# Szczegóły dotyczące niektórych kwestii
### Implementowanie interfejsów klas .NET
W języku CPython3 (PythonNet2.5) nie można łatwo używać interfejsów klasy .NET. Ten problem został rozwiązany w aparacie Dynamo_PythonNet3.

Uwagi:

- Klasa języka Python, która pochodzi z klasy .NET, musi mieć atrybut __namespace__.
- Klasa _Custom_FamilyOption_ zawiera przykład z parametrami _ref_ i _out_ zwracanymi jako krotka.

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

### Brak konwersji kolekcji i tablic .NET

To jest główna zmiana w stosunku do języka CPython3 (PythonNet 2.5), który wykonywał automatyczną konwersję niejawną.

W aparacie PythonNet3:

> 1. Usunięto automatyczną konwersję.
> 2. Kolekcje i tablice .NET implementują teraz standardowe interfejsy kolekcji Python (collections.abc).
> 3. Obiekt .NET zachowuje się jak widok, co jest wydajne, ponieważ nie ma potrzeby kopiowania danych.
> 4. Metod .NET, takich jak LINQ, można używać bezpośrednio w tych obiektach.
> 5. Aby użyć metod specyficznych dla list Python (takich jak append()) lub indeksowania z użyciem nawiasów kwadratowych, jest wymagana jawna konwersja za pomocą metody list().

**Konsekwencje indeksowania IEnumerable<T>:**

Bezpośrednie indeksowanie _[index]_ nie jest możliwe w przypadku typów _IEnumerable_ zwracanych przez niektóre metody.

Oto przykład z aparatu PythonNet3, w którym nie można użyć indeksowania, ponieważ metoda _face.ToProtoType()_ zwraca wartość IEnumerable, a nie IList<T>.

**Stary (niepoprawny) kod:**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**Nowy kod (przy użyciu integracji LINQ lub konwersji):**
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

Wskazówki:

- W przypadku przekazania funkcji lambda jako parametru funkcji musi on zostać jawnie przekonwertowany, na przykład na _System.Func[<typ_wejściowy>, <typ_wyjściowy>]_.
- Niektóre biblioteki rozszerzeń, takie jak _DataTableExtensions_, nadal nie działają.

**Przykład użycia metod rozszerzeń LINQ**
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
