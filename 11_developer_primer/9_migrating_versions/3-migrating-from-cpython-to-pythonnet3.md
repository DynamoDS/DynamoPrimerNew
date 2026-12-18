# CPython3 (PythonNet2.5)から PythonNet3 に移行する

この移行は簡単ですが、.NET タイプの管理方法に根本的な変更が加えられます。

**もちろん、前のセクションで述べたすべての事項を考慮に入れる必要があります。**

PythonNet3 は、CPython エコシステム(NumPy、Pandas など)を活用しながら、「Dynamo における Python」の使用感を IronPython が提供する使用感に近づけることを目的としています。PythonNet3 は、Python/.NET 相互運用のための業界標準です。

# 主な利点と改善点

| **機能**   | **PythonNet3(Python 3.7+/Python.NET v3)**     | **コメント**       |   
| -------------- | -------------------------------|----------------------- | 
| **CPython エコシステム** | 最新の PyPI エコシステム全体(NumPy、Pandasなど)へのアクセスが非常に容易。|| 
| **.NET コレクション機構** | 自動変換は廃止されました。このオブジェクトはデータをコピーせず、.NET コレクションの「ビュー」として機能するため、パフォーマンスが向上します。ただし、これらオブジェクトは _collections.abc_ の標準 Python コレクション インタフェースを実装しています。|| 
| **IEnumerable** | PyObject は、IEnumerable<T> に加えて IEnumerable も実装するようになりました。すべての .NET クラス インスタンスが反復可能として扱われるバグが修正されました。
(例: _hasattr(pyObject, "__iter___") )|| 
|**LINQ** | _IEnumerable<T>_ で LINQ の拡張メソッドを使用できるようになりました。|Dynamo の機能| 
| **メソッドのオーバーロード** |ジェネリック型パラメータを持つメソッド(<T>)を含め、サポートが改善されました。|| 
| **C# 演算子** |Python の二項/単項算術演算子は、対応する C# 演算子メソッドを呼び出すようになりました。|| 
| **.NET クラス インタフェース** |.NET クラス インタフェースのサポートが簡略化されました。|Dynamo の機能| 
| **out、ref パラメータ** | _ref_ および _out_ パラメータを使用する .NET メソッドを、Python でオーバーロードできるようになりました。これを行うには、変更されたこれらのパラメータの値を​タプルとして返す必要があります。|| 
| **C# 算術演算子** | Python の二項/単項算術演算子は、対応する C# 演算子メソッドを呼び出すようになりました。|| 
| **継承とビルダー** | Python で .NET タイプのメソッド __init__ をオーバーロードする場合、_super().__init___(...)を使用して、ベース クラスのコンストラクタを明示的に呼び出す必要があります。|| 
| **列挙型の変換** | C# 列挙型と Python 整数型との間の暗黙的変換は無効になりました。今後は、列挙型のメンバ(例:_MonEnum.Option_)を使用する必要があります。_また、.NET メソッド **Enum.Value.ToString()** は、整数値ではなく、値の名前を返すようになりました。_|IronPython と同様|

# いくつかのポイントの詳細
### .NET クラス インタフェースの実装
CPython3(PythonNet2.5)では、.NET クラス インタフェースを簡単に使用することはできません。これは、Dynamo_PythonNet3 で修正されました。

注:

- .NET クラスから派生する Python クラスには、属性 __namespace__ が必要です
- クラス _Custom_FamilyOption_ には、_ref_ および _out_ パラメータをタプルとして返す例が含まれています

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

### .NET コレクションおよび配列の変換は行われない

これは、自動的かつ暗黙的に変換を実行していた CPython3(PythonNet 2.5)からの大きな変更点です。

PythonNet3 では、

> 1. 自動変換は廃止されました。
> 2. .NET コレクションおよび配列で、標準の Python コレクション インタフェース(collections.abc)が実装されるようになりました。
> 3. .NET オブジェクトは「ビュー」のように動作し、データのコピーが行われないため効率的です。
> 4. これらのオブジェクトには、LINQ などの .NET メソッドを直接使用できます。
> 5. Python リスト固有のメソッド(append()など)や、各括弧によるインデックス指定を使用するには、list()による明示的な変換が必要です。

**IEnumerable のインデックス指定への影響<T>:**

インデックス _[index]_ による直接指定は、特定のメソッドによって返されるタイプ _IEnumerable_ では使用できません。

次に、PythonNet3 でインデックス指定を使用できない例を示します。これは、メソッド _face.ToProtoType()_ が IList<T> ではなく IEnumerable を返すためです。

**古い(または誤った)コード:**
```python
element = UnwrapElement(IN[0])

# GetSideFaces return an Ilist so we can use indexer
ref = HostObjectUtils.GetSideFaces(element, ShellLayerType.Exterior)[0] 

face = element.GetGeometryObjectFromReference(ref)

# ToProtoType() on Revit face return an IEnumerable so we can't use indexer
ds_surface = face.ToProtoType()[0] 
```

**新しいコード(LINQ の使用、または変換):**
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

ヒント:

- lambda 関数を関数パラメータとして渡す場合は、_System.Func[<input_type>, <output_type>]_などに明示的に変換する必要があります。
- _DataTableExtensions_ など、一部の拡張ライブラリはまだ機能していません。

**LINQ 拡張メソッドの使用例**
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
