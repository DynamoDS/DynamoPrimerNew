# 从 CPython3 (PythonNet2.5) 移植到 PythonNet3

此移植更为简单，但涉及 .NET 类型管理方面的根本更改。

**当然，必须考虑上一节中提到的所有内容。**

PythonNet3 旨在使“Dynamo 中的 Python”体验更接近 IronPython 提供的体验，同时利用 CPython 生态系统（NumPy、Pandas 等）。它是 Python/.NET 互操作性的行业标准。

# 主要优势和改进

| **功能**   | **PythonNet3(Python 3.7+/Python.NET v3)**     | **注释**       |   
| -------------- | -------------------------------|----------------------- | 
| **CPython 生态系统** | 对整个现代 PyPI 生态系统（NumPy、Pandas 等）的便捷访问。|| 
| **.NET 集合机制** | 自动转换功能已移除。该对象是 .NET 集合的“视图”，无需复制数据，因此性能更高。但它们实现了 _collections.abc_ 的标准 Python 集合接口。|| 
| **IEnumerable** | 除了 IEnumerable<T> 之外，PyObject 现在还实现 IEnumerable。修复了所有 .NET 类实例都被视为可迭代的错误。
（例：_hasattr(pyObject, "__iter___") ）|| 
|**LINQ** | 可以在 _IEnumerable<T>_ 上使用 LINQ 方法扩展。|Dynamo 功能| 
| **方法重载** |支持已得到改进，包括对具有泛型参数 (<T>) 的方法的支持。|| 
| **C# 运算符** |Python 的二进制和一元算术运算符现在调用相应的 C# 运算符方法。|| 
| **.NET 类接口** |简化了对 .NET 类接口的支持。|Dynamo 功能| 
| **out 或 ref 参数** | 现在，您可以在 Python 中重载使用 _ref_ 和 _out_ 参数的 .NET 方法。为此，您需要返回值 ​​以元组形式返回这些已修改参数的值。|| 
| **C# 算术运算符** | Python 的二进制和一元算术运算符现在调用相应的 C# 运算符方法。|| 
| **继承和构造函数** | 如果在 Python 中重载了 .NET 类型的方法 __init__，则现在必须使用 _super().__init___(...) 显式调用基类构造函数。|| 
| **枚举的转换** | 已禁用 C# 枚举和 Python 整数之间的隐式转换。现在必须使用枚举成员（例如，_MonEnum.Option_）。_此外，.NET 方法 **Enum.Value.ToString()** 现在返回值名称，而不是其整数。_|类似于 IronPython|

# 关于某些要点的详细信息
### 实现 .NET 类接口
在 CPython3 (PythonNet2.5) 中，无法轻松使用 .NET 类接口。此问题现已通过 Dynamo_PythonNet3 修复。

注意：

- 从 .NET 类派生的 Python 类必须具有属性 __namespace__
- 类 _Custom_FamilyOption_ 包含一个示例，其中 _ref_ 和 _out_ 参数以元组形式返回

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

### 不转换 .NET 集合和数组

这是与执行自动隐式转换的 CPython3 (PythonNet 2.5) 相比的主要更改。

使用 PythonNet3：

> 1. 自动转换功能已移除。
> 2. .NET 集合和数组现在实现标准的 Python 集合接口 (collections.abc)。
> 3. .NET 对象的行为类似于“视图”，由于没有数据复制，因此效率很高。
> 4. 可以直接对这些对象使用 .NET 方法（如 LINQ）。
> 5. 要使用 Python 列表特有的方法（如 append()）或方括号索引，需要通过 list() 进行显式转换。

**对 IEnumerable<T> 索引的影响：**

对于某些方法返回的类型 _IEnumerable_，无法直接建立索引 _[index]_。

下面是 PythonNet3 示例，我们无法使用索引，因为方法 _face.ToProtoType()_ 返回 IEnumerable，而不是 IList<T>。

**旧（或不正确）代码：**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**新代码（使用 LINQ 或转换）：**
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

建议：

- 将 lambda 函数作为函数参数传递时，必须显式将其转换，例如将其转换为 _System.Func[<input_type>, <output_type>]_。
- 某些扩展库仍然不起作用，如 _DataTableExtensions_。

**使用 LINQ 扩展方法的示例**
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
