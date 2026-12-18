# 從 CPython3 (PythonNet2.5) 移轉至 PythonNet3

這種移轉較簡單，但會牽涉到 .NET 類型管理的根本變更。

**當然，同時必須考慮上一節提到的所有事項。**

PythonNet3 的目的是為了讓「Dynamo 中的 Python」體驗更接近 IronPython 提供的體驗，同時運用 CPython 生態系統 (NumPy、Pandas 等)。它是 Python/.NET 互通性的業界標準。

# 主要的優點與改進之處

| **功能**   | **PythonNet3(Python 3.7+/Python.NET v3)**     | **備註**       |   
| -------------- | -------------------------------|----------------------- | 
| **CPython 生態系統** | 可順暢存取整個現代 PyPI 生態系統 (NumPy、Pandas 等)。|| 
| **.NET 集合機制** | 自動轉換功能已移除。物件是 .NET 集合的「視圖」，不會複製資料，因此可提高效能。不過，它們實作 _collections.abc_ 的標準 Python 集合介面。|| 
| **IEnumerable** | 除了 IEnumerable<T> 之外，PyObject 現在還實作 IEnumerable。修正所有 .NET 類別例證都被視為可迭代的錯誤。
(範例：_hasattr(pyObject, "__iter___") )|| 
|**LINQ** | 能夠在 _IEnumerable<T>_ 上使用 LINQ 方法延伸。|Dynamo 功能| 
| **方法過載** |改進支援，包括對具有一般類型參數 (<T>) 的方法的支援。|| 
| **C# 運算子** |Python 的二進位和一元算術運算子現在會呼叫對應的 C# 運算子方法。|| 
| **.NET 類別介面** |簡化對 .NET 類別介面的支援。|Dynamo 功能| 
| **Out 或 ref 參數** | 您現在可以在 Python 中過載使用 _ref_ 和 _out_ 參數的 .NET 方法。若要執行此作業，您必須傳回​​這些修改後參數的值做為元組。|| 
| **C# 算術運算子** | Python 的二進位和一元算術運算子現在會呼叫對應的 C# 運算子方法。|| 
| **繼承項目和建置器** | 如果您在 Python 中過載 .NET 類型的方法 __init__，現在必須使用 _super().__init___(...) 明確呼叫基底類別建構函式。|| 
| **列舉的轉換** | 停用 C# 列舉與 Python 整數之間的隱含轉換。您現在必須使用列舉成員 (例如，_MonEnum.Option_ )。_此外，.NET 方法 **Enum.Value.ToString()** 現在會傳回值名稱，而非其整數。_|類似於 IronPython|

# 一些要點的細節
### 實作 .NET 類別介面
在 CPython3 (PythonNet 2.5) 中，很難輕鬆使用 .NET 類別介面。Dynamo_PythonNet3 現在已修正此問題。

注意:

- 衍生自 .NET 類別的 Python 類別必須具有 __namespace__ 屬性
- 類別 _Custom_FamilyOption_ 包括一個以元組傳回 _ref_ 和 _out_ 參數的範例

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

### 不轉換 .NET 集合和陣列

這是相較於 CPython3 (PythonNet 2.5) 的主要變更，之前會執行自動隱含的轉換。

使用 PythonNet3：

> 1. 自動轉換功能已移除。
> 2. .NET 集合和陣列現在實作標準 Python 集合介面 (collections.abc)。
> 3. .NET 物件的行為與「視圖」類似，因為不複製資料，所以很有效率。
> 4. 您可以直接對這些物件使用像是 LINQ 的 .NET 方法。
> 5. 若要使用 Python 清單特有的方法 (例如 append()) 或括號索引，需要透過 list() 進行明確轉換。

**對 IEnumerable<T> 編製索引的結果：**

對由特定方法傳回的 _IEnumerable_ 類型，無法直接對 _[index]_ 編製索引。

以下是一個 PythonNet3 範例，我們無法使用索引，因為方法 _face.ToProtoType()_ 會傳回 IEnumerable，而非 IList<T>。

**舊的 (或不正確的) 程式碼：**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**新程式碼 (使用 LINQ 或轉換)：**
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

建議：

- 將 lambda 函數作為函數參數傳遞時，必須明確將其轉換，例如轉換為 _System.Func[<input_type>, <output_type>]_。
- 某些延伸資源庫仍然無法運作，例如 _DataTableExtensions_。

**使用 LINQ 延伸方法的範例**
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
