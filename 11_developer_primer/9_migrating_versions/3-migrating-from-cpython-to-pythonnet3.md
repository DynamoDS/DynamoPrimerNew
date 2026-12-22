# CPython3(PythonNet2.5)에서 PythonNet3로 마이그레이션하기

이 마이그레이션은 더 간단하지만 .NET 유형의 관리가 근본적으로 변경되었습니다.

**물론 이전 섹션에서 언급한 모든 사항을 고려해야 합니다.**

PythonNet3는 CPython 에코시스템(NumPy, Pandas 등)을 활용하면서 “Dynamo의 Python” 환경을 IronPython에서 제공하는 환경과 더 가깝게 만드는 것을 목표로 합니다. 이것이 Python/.NET 상호 운용성의 업계 표준입니다.

# 주요 이점 및 개선 사항

| **기능**   | **PythonNet3(Python 3.7+/Python.NET v3)**     | **해설**       |   
| -------------- | -------------------------------|----------------------- | 
| **CPython 에코시스템** | 전체 최신 PyPI 에코시스템(NumPy, Pandas 등)에 대한 보다 쉬운 액세스|| 
| **.NET 컬렉션 메커니즘** | 자동 변환이 제거되었습니다. 이 객체는 데이터를 복사하지 않는 .NET 컬렉션의 “뷰”이므로 성능이 향상됩니다. 그러나 _collections.abc_의 표준 Python 컬렉션 인터페이스를 구현합니다.|| 
| **IEnumerable** | 이제 PyObject는 IEnumerable<T> 외에 IEnumerable도 구현합니다. 모든 .NET 클래스 인스턴스가 Iterable로 처리되는 버그가 수정되었습니다.
(ex: _hasattr(pyObject, "__iter___") )|| 
|**LINQ** | _IEnumerable<T>_에서 LINQ 메서드 확장을 사용할 수 있습니다.|Dynamo 기능| 
| **메서드 오버로드** |일반 유형 매개변수(<T>)가 있는 메서드를 포함하여 지원이 향상되었습니다.|| 
| **C# 연산자** |이제 Python의 이항 및 단항 산술 연산자가 해당 C# 연산자 메서드를 호출합니다.|| 
| **.NET 클래스 인터페이스** |.NET 클래스 인터페이스에 대한 지원이 간소화되었습니다.|Dynamo 기능| 
| **Out 또는 ref 매개변수** | 이제 Python에서 _ref_ 및 _out_ 매개변수를 사용하는 .NET 메서드를 오버로드할 수 있습니다. 이렇게 하려면 이러한 수정된 매개변수의 값을​튜플로 반환해야 합니다.|| 
| **C# 산술 연산자** | 이제 Python의 이항 및 단항 산술 연산자가 해당 C# 연산자 메서드를 호출합니다.|| 
| **상속 항목 및 빌더** | Python에서 .NET 유형의 메서드 __init__를 오버로드하는 경우 이제 _super().__init___(...)를 사용하여 기본 클래스 생성자를 명시적으로 호출해야 합니다.|| 
| **열거 변환** | C# 열거형과 Python 정수 간의 암시적 변환은 비활성화됩니다. 이제 열거형 멤버(예:_MonEnum.Option_)를 사용해야 합니다. _또한 이제 .NET 메서드 **Enum.Value.ToString()**이 정수 대신 값 이름을 반환합니다._|IronPython과 유사|

# 일부 사항에 대한 상세 정보
### .NET 클래스 인터페이스 구현
CPython3(PythonNet2.5)에서는 .NET 클래스 인터페이스를 쉽게 사용할 수 없습니다. 이 문제는 이제 Dynamo_PythonNet3를 통해 수정되었습니다.

참고:

- .NET 클래스에서 파생된 Python 클래스에는 __namespace__ 속성이 있어야 합니다.
- 클래스 _Custom_FamilyOption_에는 튜플로 반환되는 _ref_ 및 _out_ 매개변수가 있는 예제가 포함되어 있습니다.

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

### .NET 컬렉션 및 배열을 변환하지 않음

이것은 자동 암시적 변환을 수행했던 CPython3(PythonNet 2.5)에서 달라진 주요 변경 사항입니다.

PythonNet3의 경우:

> 1. 자동 변환이 제거되었습니다.
> 2. .NET 컬렉션 및 배열은 이제 표준 Python 컬렉션 인터페이스(collections.abc)를 구현합니다.
> 3. .NET 객체는 “뷰”처럼 동작하며 데이터 복사가 수행되지 않으므로 효율적입니다.
> 4. 이러한 객체에서 직접 LINQ와 같은 .NET 메서드를 사용할 수 있습니다.
> 5. Python 리스트와 관련된 메서드(예: append()) 또는 괄호 인덱싱이 있는 메서드를 사용하려면 list()를 통한 명시적 변환이 필요합니다.

**IEnumerable<T> 인덱싱에 미치는 결과:**

직접 인덱싱 _[index]_는 특정 메서드에 의해 반환된 _IEnumerable_ 유형에서는 불가능합니다.

다음은 PythonNet3의 예로, _face.ToProtoType()_ 메서드가 IList<T>가 아닌 IEnumerable을 반환하기 때문에 인덱싱을 사용할 수 없는 경우입니다.

**이전(또는 잘못된) 코드:**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**새 코드(LINQ 또는 변환 사용):**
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

어드바이스:

- lambda 함수를 함수 매개변수로 전달하는 경우 명시적으로 변환해야 합니다(예: _System.Func[<input_type>, <output_type>]_).
- _DataTableExtensions_와 같은 일부 확장 라이브러리는 여전히 작동하지 않습니다.

**LINQ 확장 메서드 사용 예**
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
