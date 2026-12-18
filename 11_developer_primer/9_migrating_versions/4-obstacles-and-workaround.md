# Obstáculos encontrados com o PythonNet3 e soluções alternativas

### Propriedades do tipo “Indexador”

As propriedades do tipo “Indexador” (como acesso a _Space_ na API do Revit) não são mais tratadas diretamente com a sintaxe de colchetes. O indexador deve ser substituído pelo método _get_ correspondente.

**Exemplo:**

**Código antigo:**

```py 
space = elem.Space[phase]
```
**Novo código:**
```py
space = elem.get_Space(phase)
```
### Erro na coleção de conjuntos Python
A Coleção Python _set()_ não aceita objetos do tipo _ElementId.InvalidId_.

**Soluções alternativas:**
- Filtrar IDs inválidas na construção do _set()_
- Usar a classe .NET _HashSet<T>

**Exemplo (Filtragem):**
```py
setViewsIds = set([w.OwnerViewId for w in allWires if w.OwnerViewId != ElementId.InvalidElementId])
```
### Declaração “with” em objetos .NET

O uso da palavra-chave _with_ em objetos .NET (que implementam a interface _IDisposable_) atualmente gera um erro com o PythonNet3, ao contrário do IronPython.

**Solução alternativa:** Crie um gerenciador de contexto personalizado para lidar explicitamente com o método _Dispose()_.

**Exemplo (Gerenciador de contexto personalizado CManager):**

```py
import sys
import clr
import System

# Add Assemblies for AutoCAD and Civil3D
clr.AddReference('AcMgd')
clr.AddReference('AcCoreMgd')
clr.AddReference('AcDbMgd')
clr.AddReference('AecBaseMgd')
clr.AddReference('AecPropDataMgd')
clr.AddReference('AeccDbMgd')

# Import references from AutoCAD
from Autodesk.AutoCAD.Runtime import *
from Autodesk.AutoCAD.ApplicationServices import *
from Autodesk.AutoCAD.EditorInput import *
from Autodesk.AutoCAD.DatabaseServices import *
from Autodesk.AutoCAD.Geometry import *

# Import references from Civil3D
from Autodesk.Civil.ApplicationServices import *
from Autodesk.Civil.DatabaseServices import *

# The inputs to this node will be stored as a list in the IN variables.
dataEnteringNode = IN

adoc = Application.DocumentManager.MdiActiveDocument
editor = adoc.Editor

class CManager:
    """
    a custom context manager for Disposable Object
    """
    def __init__(self, obj):
        self.obj = obj
       
    def __enter__(self):
        return self.obj
       
    def __exit__(self, exc_type, exc_value, exc_tb):
        self.obj.Dispose()
        if exc_type:
            error = f"{exc_value} at line {exc_tb.tb_lineno}"
            raise ValueError( error)
        return self
             
        
dynCADObjects = IN[0]
with adoc.LockDocument():
    with CManager(adoc.Database) as db:
        print(db)
        with CManager(db.TransactionManager.StartTransaction()) as t:
            print(t)
            for dynObj in dynCADObjects:
                ent = t.GetObject(dynObj.AcadObjectId, OpenMode.ForWrite)
                ent.Layer = "Layer1"
                #a = 10 /0
            t.Commit()

print(f"{db.IsDisposed=}")
print(f"{t.IsDisposed=}")
```
### Objetos .NET que herdam de uma interface
No caso de objetos que herdam de uma interface .NET, pode ser necessário converter o objeto nessa interface para usar os métodos herdados.

**Exemplo (chamar _BeginInit()_ em uma _PictureBox_):**

No exemplo abaixo, você encontrará a sintaxe do PythonNet para executar uma conversão explícita em uma interface .NET.

```py
class Form8(Form):
    def __init__(self):
        super().__init__() # necessary  if you override the __init__ method
        self.InitializeComponent()
   
    def InitializeComponent(self):
        self._pictureBox1 = System.Windows.Forms.PictureBox()
        System.ComponentModel.ISupportInitialize(self._pictureBox1).BeginInit()
        self.SuspendLayout()
```

A linha _System.ComponentModel.ISupportInitialize(self._{ 0}pictureBox1). BeginInit()_ é, portanto, uma chamada de método em uma interface explícita:

- Ela “converte” (ou melhor, acessa) o objeto _self._pictureBox1_ por meio da implementação da interface _ISupportInitialize_.
- Em seguida, ela chama o método _BeginInit()_ dessa interface

### Atributos perdidos em instâncias de classe .NET ao atribuir a _out_

As instâncias de classe Python derivadas de uma classe .NET podem ter seus atributos removidos pelo Dynamo Wrapper ao serem atribuídas à variável _out_.

**Solução alternativa**:

Encapsule o objeto .NET em uma classe Python simples antes de atribuí-lo a _out_.

**Exemplo**:

```py
# Load the Python Standard and DesignScript Libraries
import sys
import clr

clr.AddReference('System.Drawing')
clr.AddReference('System.Windows.Forms')
import System.Drawing
import System.Windows.Forms

from System.Drawing import *
from System.Windows.Forms import *

class WrappNetObj:
     def __init__(self, obj):
         self.InnerObject = obj
     def __repr__(self):
         return "WrappNetObj_" + self.InnerObject.GetType().ToString()

class Form8(Form):
    def __init__(self):
        super().__init__()
        self.out_value = 7
        self.InitializeComponent()
   
    def InitializeComponent(self):
        self.SuspendLayout()
        #
        #Form8
        #
        self.ClientSize = System.Drawing.Size(284, 261)
        self.Name = "Form8"
        self.Text = "Form8"
        self.ResumeLayout(False)

win_obj = Form8()
OUT = WrappNetObj(win_obj)
```

![objeto interno](../../.gitbook/assets/inner-object.png)

![nenhum objeto interno](../../.gitbook/assets/no-inner-object.png)

### Linha de erro ausente

Em casos raros, o número da linha de erro na mensagem de erro do nó Python pode estar ausente.

Aqui estão algumas soluções enquanto aguarda uma correção:

Implemente um bloco try-except com a biblioteca _traceback_ e imprima o erro.
Implemente um bloco try-except com um _logger_ e escreva o erro.
Implemente um depurador, por exemplo, usando _sys.settrace()_.

**Conclusão**
O PythonNet3 se estabelece não apenas como o padrão atual, mas como o único caminho sustentável para o desenvolvimento no Dynamo. 
