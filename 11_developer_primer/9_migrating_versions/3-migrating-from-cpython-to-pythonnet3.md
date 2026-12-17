# Переход с CPython3 (PythonNet2.5) на PythonNet3

Этот переход более простой, но он включает в себя фундаментальные изменения в работе с типами .NET.

**Разумеется, необходимо учитывать все, что было упомянуто в предыдущем разделе.**

Движок PythonNet3 призван приблизить возможности Python в Dynamo к возможностям IronPython, при этом используя экосистему CPython (NumPy, Pandas и т. д.). Это отраслевой стандарт для взаимодействия с Python и .NET.

# Основные преимущества и усовершенствования

| **Возможности**   | **PythonNet3 (Python 3.7 или более поздних версий и Python.NET v3)**     | **Комментарии**       |   
| -------------- | -------------------------------|----------------------- | 
| **Экосистема CPython** | Превосходный доступ ко всей современной экосистеме PyPI (NumPy, Pandas и т. д.).|| 
| **Механизм коллекций .NET** | Автоматическое преобразование больше не действует. Объект является «представлением» коллекции .NET без копирования данных, что повышает производительность. Однако в коллекциях реализованы стандартные интерфейсы коллекций Python — _collections.abc_.|| 
| **IEnumerable** | PyObject теперь реализует IEnumerable в дополнение к IEnumerable<T>. Исправлена ошибка, из-за которой все экземпляры классов .NET рассматривались как итерируемые.
(Пример: _hasattr(pyObject, "__iter___")|| 
|**LINQ** | Возможность использовать расширения методов LINQ в _IEnumerable<T>_.|Функция Dynamo| 
| **Перегрузка методов** |Улучшена поддержка этой возможности, в том числе для методов с параметрами общего типа (<T>).|| 
| **Операторы C#** |Бинарные и унарные арифметические операторы Python теперь вызывают соответствующие методы операторов C#.|| 
| **Интерфейсы классов .NET** |Упрощена поддержка интерфейсов классов .NET.|Функция Dynamo| 
| **Параметры out и ref** | Теперь можно перегружать методы .NET в Python, использующие параметры _ref_ и _out_. Для этого необходимо возвращать значения​этих измененных параметров в виде кортежа.|| 
| **Арифметические операторы C#** | Бинарные и унарные арифметические операторы Python теперь вызывают соответствующие методы операторов C#.|| 
| **Наследование и конструкторы** | При перегрузке метода __init__ типа .NET в Python теперь необходимо явно вызывать конструктор базового класса с использованием _super().__init___(...).|| 
| **Преобразование перечислений** | Неявное преобразование между перечислениями C# и целыми числами Python отключено. Теперь необходимо использовать члены перечисления (например, _MonEnum.Option_). _Кроме того, метод **Enum.Value.ToString()** в .NET теперь возвращает имя значения вместо целого числа._|Аналогично IronPython|

# Подробности о некоторых моментах
### Реализация интерфейсов классов .NET
В CPython3 (PythonNet2.5) простое использование интерфейсов классов .NET невозможно. Теперь это исправлено в Dynamo_PythonNet3.

Примечания

- Класс Python, производный от класса .NET, должен иметь атрибут __namespace__
- Класс _Custom_FamilyOption_ включает пример с параметрами _ref_ и _out_, возвращаемыми в виде кортежа.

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

### Отсутствие преобразования коллекций и массивов .NET

Это важное отличие от CPython3 (PythonNet 2.5), где автоматически выполнялось неявное преобразование.

Для PythonNet3 верно следующее.

> 1. Автоматическое преобразование больше не действует.
> 2. В коллекциях и массивах .NET теперь реализованы стандартные интерфейсы коллекций Python (collections.abc).
> 3. Объект .NET ведет себя как «представление», что работает более эффективно за счет отсутствия копирования данных.
> 4. Можно напрямую использовать .NET, такие как LINQ, для этих объектов.
> 5. Чтобы использовать методы, предназначенные для списков Python (например, append()), или индексацию в квадратных скобках, требуется явное преобразование через list().

**Последствия для индексации IEnumerable<T>**

Прямое индексирование _[индекс]_ невозможно для типов _IEnumerable_, возвращаемых определенными методами.

Вот пример с PythonNet3, в котором использование индексации невозможно, так как метод _face.ToProtoType()_ возвращает IEnumerable, а не IList<T>.

**Старый (или неверный) код:**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**Новый код (с использованием LINQ или преобразования):**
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

Рекомендации

- При передаче лямбда-функции в качестве параметра функции необходимо ее явное преобразование, например в _System.Func[<input_type>, <output_type>]_.
- Некоторые библиотеки расширений по-прежнему не работают, например _DataTableExtensions_.

**Пример использования методов расширения LINQ**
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
