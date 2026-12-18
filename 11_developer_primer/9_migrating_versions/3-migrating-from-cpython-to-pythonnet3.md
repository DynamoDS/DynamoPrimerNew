# Migrar do CPython3 (PythonNet2.5) para o PythonNet3

Essa migração é mais simples, mas envolve alterações fundamentais no gerenciamento de tipos .NET.

**Claro, tudo o que é mencionado na seção anterior deve ser levado em consideração.**

O PythonNet3 visa aproximar a experiência do “Python no Dynamo” da oferecida pelo IronPython, aproveitando o ecossistema CPython (NumPy, Pandas etc.). É o padrão da indústria para a interoperabilidade Python/.NET.

# Principais benefícios e melhorias

| **Recursos**   | **PythonNet3(Python 3.7 ou superior/Python.NET v3)**     | **Comentários**       |   
| -------------- | -------------------------------|----------------------- | 
| **Ecossistema CPython** | Excelente acesso a todo o ecossistema PyPI moderno (NumPy, Pandas etc.).|| 
| **Mecanismo de coleções do .NET** | A conversão automática foi removida. O objeto é uma “vista” da coleção .NET, sem copiar dados, o que melhora o desempenho. No entanto, eles implementam as interfaces de coleções Python padrão de _collections.abc_.|| 
| **IEnumerable** | O PyObject agora implementa IEnumerable, além de IEnumerable<T>. Foi corrigido um erro em que todas as instâncias da classe .NET eram tratadas como Iteráveis.
(ex.: _hasattr(pyObject, “__iter___”))|| 
|**LINQ** | Capacidade de usar extensões de método LINQ em _IEnumerable<T>_.|Recurso do Dynamo| 
| **Sobrecarga de métodos** |O suporte foi melhorado, inclusive para métodos com parâmetros de tipo genérico (<T>).|| 
| **Operadores C#** |Os operadores aritméticos binários e unários do Python agora chamam os métodos de operadores em C# correspondentes.|| 
| **Interfaces de classe .NET** |Suporte simplificado para interfaces de classe .NET.|Recurso do Dynamo| 
| **Parâmetros out ou ref** | Agora é possível sobrecarregar os métodos .NET no Python que usam os parâmetros _ref_ e _out_. Para fazer isso, você precisa retornar os valores ​​desses parâmetros modificados como uma tupla.|| 
| **Operadores aritméticos em C#** | Os operadores aritméticos binários e unários do Python agora chamam os métodos de operadores em C# correspondentes.|| 
| **Patrimônio e construtores** | Se você sobrecarregar o método __init__ de um tipo .NET no Python, agora deverá chamar explicitamente o construtor da classe base usando _super().__init___(...).|| 
| **Conversões de enumerações** | A conversão implícita entre enumerações C# e números inteiros do Python está desativada. Agora você deve usar membros de enumeração (por exemplo, _MonEnum.Option_). _Além disso, o método .NET **Enum.Value.ToString()** agora retorna o nome do valor em vez do número inteiro._|semelhante ao IronPython|

# Detalhes sobre alguns pontos
### Implementação de interfaces de classe .NET
No CPython3 (PythonNet2.5), é impossível usar facilmente interfaces de classe .NET. Isso foi corrigido com o Dynamo_PythonNet3.

Observações:

- Uma classe Python derivada de uma classe .NET deve ter o atributo __namespace__
- A classe _Custom_FamilyOption_ inclui um exemplo com os parâmetros _ref_ e _out_ sendo retornados como uma tupla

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

### Nenhuma conversão de coleções e matrizes .NET

Essa é a principal alteração em relação ao CPython3 (PythonNet 2.5), que executava a conversão implícita automática.

Com o PythonNet3:

> 1. A conversão automática foi removida.
> 2. As coleções e matrizes do .NET agora implementam as interfaces de coleções Python padrão (collections.abc).
> 3. O objeto .NET se comporta como uma “vista”, o que é eficiente porque não há cópia de dados.
> 4. É possível usar métodos .NET como LINQ diretamente nesses objetos.
> 5. Para usar métodos específicos para listas do Python (como append()) ou indexação de colchetes, é necessária uma conversão explícita via list().

**Consequências na indexação de IEnumerable<T>:**

A indexação direta _[index]_ é impossível em tipos _IEnumerable_ retornados por determinados métodos.

Aqui está um exemplo com o PythonNet3 em que não podemos usar indexação porque o método _face. ToProtoType()_ retorna um IEnumerable e não um IList<T>.

**Código antigo (ou incorreto):**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**Novo código (usando LINQ ou conversão):**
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

Recomendação:

- Ao passar uma função lambda como parâmetro de uma função, ela deve ser convertida explicitamente, por exemplo, em _System.Func[<input_type>, <output_type>]_.
- Algumas bibliotecas de extensão ainda não funcionam, como _DataTableExtensions_.

**Exemplo de uso de métodos de extensão LINQ**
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
