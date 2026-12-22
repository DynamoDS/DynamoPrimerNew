# Migrazione da CPython3 (PythonNet2.5) a PythonNet3

Questa migrazione è più semplice, ma comporta cambiamenti fondamentali nella gestione dei tipi .NET.

**Ovviamente, occorre tenere conto di tutto ciò che è stato menzionato nella sezione precedente.**

PythonNet3 mira ad avvicinare l'esperienza di “Python in Dynamo” a quella offerta da IronPython, sfruttando al contempo l'ecosistema CPython (NumPy, Pandas, ecc.). È lo standard di settore per l'interoperabilità Python/.NET.

# Principali vantaggi e miglioramenti

| **Funzionalità**   | **PythonNet3(Python 3.7 e versioni successive/Python.NET v3)**     | **Commenti**       |   
| -------------- | -------------------------------|----------------------- | 
| **Ecosistema CPython** | Offre un ottimo accesso all'intero ecosistema PyPI moderno (NumPy, Pandas, ecc.).|| 
| **Meccanismo delle raccolte .NET** | La conversione automatica viene rimossa. L'oggetto rappresenta una "vista" della raccolta .NET, senza copiare i dati, il che migliora le prestazioni. Tuttavia, le raccolte .NET implementano le interfacce standard delle raccolte di Python _collections.abc_.|| 
| **IEnumerable** | PyObject ora implementa IEnumerable oltre a IEnumerable<T>. È stato risolto un bug per cui tutte le istanze delle classi .NET venivano trattate come Iterable.
(es: _hasattr(pyObject, "__iter___") )|| 
|**LINQ** | È possibile utilizzare le estensioni del metodo LINQ in _IEnumerable<T>_.|Funzionalità di Dynamo| 
| **Sovraccarico dei metodi** |È stato migliorato il supporto, anche per i metodi con parametri di tipo generico (<T>).|| 
| **Operatori in C#** |Gli operatori aritmetici binari e unari di Python ora richiamano i corrispondenti metodi degli operatori in C#.|| 
| **Interfacce delle classi .NET** |È stato semplificato il supporto per le interfacce delle classi .NET.|Funzionalità di Dynamo| 
| **Parametri out o ref** | Ora è possibile sovraccaricare in Python i metodi .NET che utilizzano i parametri _ref_ e _out_. Per farlo, è necessario restituire i valori ​​di questi parametri modificati sotto forma di tupla.|| 
| **Operatori aritmetici in C#** | Gli operatori aritmetici binari e unari di Python ora richiamano i corrispondenti metodi degli operatori in C#.|| 
| **Patrimonio e compilatori** | Se in Python si sovraccarica il metodo __init__ di un tipo .NET, è ora necessario chiamare esplicitamente il costruttore delle classi di base utilizzando _super().__init___(...).|| 
| **Conversioni di enumerazioni** | La conversione implicita tra le enumerazioni in C# e i numeri interi di Python è disattivata. Ora è necessario utilizzare i membri dell'enumerazione (ad esempio,_MonEnum.Option_). _Inoltre, il metodo .NET **Enum.Value.ToString()** ora restituisce il nome del valore anziché il suo numero intero._|simile ad IronPython|

# Dettagli su alcuni punti
### Implementazione delle interfacce delle classi .NET
In CPython3 (PythonNet2.5) non è possibile utilizzare facilmente le interfacce delle classi .NET. Questo problema è stato ora risolto con Dynamo_PythonNet3.

Note

- Una classe di Python derivante da una classe .NET deve avere l'attributo __namespace__.
- La classe _Custom_FamilyOption_ include un esempio con i parametri _ref_ e _out_ restituiti sotto forma di tupla.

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

### Nessuna conversione delle raccolte e delle matrici .NET

Questa è la principale differenza rispetto a CPython3 (PythonNet 2.5), che effettuava una conversione implicita automatica.

Con PythonNet3:

> 1. La conversione automatica viene rimossa.
> 2. Le raccolte e le matrici .NET ora implementano le interfacce standard delle raccolte di Python (collections.abc).
> 3. L'oggetto .NET si comporta come una "vista", il che risulta efficiente poiché non comporta alcuna copia dei dati.
> 4. È possibile utilizzare metodi .NET come LINQ direttamente su questi oggetti.
> 5. Per utilizzare metodi specifici degli elenchi di Python (come append()) o l'indicizzazione tra parentesi, è necessaria una conversione esplicita tramite list().

**Conseguenze sull'indicizzazione di IEnumerable<T>:**

L'indicizzazione diretta _[index]_ non è possibile sui tipi _IEnumerable_ restituiti da determinati metodi.

Ecco un esempio con PythonNet3 in cui non è possibile utilizzare l'indicizzazione perché il metodo _face. ToProtoType()_ restituisce IEnumerable anziché IList<T>.

**Codice vecchio (o errato):**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**Codice nuovo (utilizzando LINQ o conversione):**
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

Suggerimento:

- Quando si passa una funzione lambda come parametro di una funzione, è necessario convertirla esplicitamente, ad esempio in _System.Func[<tipo_input>, <tipo_output>]_.
- Alcune librerie di estensioni continuano a non funzionare, come ad esempio _DataTableExtensions_.

**Esempio di utilizzo dei metodi di estensione LINQ**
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
