# Migrar ícones de nós para o .NET 10

## Visão geral

O Dynamo 4.0 é executado no .NET 10. Se o pacote incluir ícones de nós, talvez seja necessário atualizar a forma como esses ícones são armazenados. Os pacotes que ainda usam o formato de ícone antigo podem falhar na compilação ou os ícones podem não aparecer na biblioteca de nós.

Este guia explica o que mudou, por que mudou e como atualizar o pacote.

## Por que os ícones deixaram de funcionar

Os ícones de nós nos pacotes do Dynamo são armazenados em um arquivo `*Images.resx`, compilados em um `YourPackage.customization.dll` e carregados no tempo de execução pelo Dynamo.

Historicamente, muitos pacotes incorporavam ícones como objetos `System.Drawing.Bitmap` dentro do arquivo `.resx`. Esse formato depende do `BinaryFormatter` para serialização. O **`BinaryFormatter` foi removido no .NET 10**, portanto:

- **Tempo de compilação:** `GenerateResource` pode falhar ao processar entradas `.resx` antigas.
- **Tempo de execução:** `ResourceManager.GetObject()` pode gerar uma exceção quando o Dynamo tenta carregar os ícones.

As bibliotecas integradas do Dynamo foram migradas no [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) **evitando totalmente o `BinaryFormatter`** – os ícones agora são armazenados como dados brutos `byte[]` de PNG por meio de `ResXFileRef`, e não como objetos `Bitmap` serializados.

Não há um substituto direto para o `BinaryFormatter`. A abordagem suportada é migrar os recursos de ícones para o novo formato.

## Quem precisa agir

Será necessário migrar se o pacote:

- Tiver como destino o Dynamo 4.0 /.NET 10 **e**
- Tiver um `YourPackageImages.resx` (ou similar) com entradas como:

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

**Não** será necessário alterar:

- Arquivos `.resx` de localização de sequências de caracteres (`Properties/Resources.resx`) – eles não são afetados.
- Pacotes sem ícones de nós.
- O canal de processamento geral `*.customization.dll` – somente o **formato de conteúdo** dentro do `.resx` é alterado.

## Como o Dynamo carrega ícones (inalterado)

O canal de processamento de carregamento é o mesmo de antes:

1. A biblioteca de nós compila `YourPackage.dll`.
2. Uma etapa pós-compilação compila `YourPackageImages.resx` → `YourPackage.customization.dll`.
3. Ambos as DLLs são colocadas em `package/bin/`.
4. O Dynamo carrega ícones por meio de `ResourceManager("{AssemblyName}Images", customizationAssembly)`.

O que mudou foi o **tipo de dados** armazenados na montagem de recursos: `byte[]` (bytes PNG) em vez de `Bitmap` serializado.

---

## Etapas de migração

### 1\. Extrair os ícones como arquivos PNG

Para cada ícone incorporado no `.resx`, salve-o como um arquivo `.png` individual. Um layout típico:

```
MyPackage/
├── bin/
│   ├── MyPackage.dll
│   └── MyPackage.customization.dll   ← generated at build
├── Images/
│   ├── MyCompany.MyPackage.MyNode.Large.png
│   └── MyCompany.MyPackage.MyNode.Small.png
├── MyPackageImages.resx
└── MyPackage.csproj
```

**Regras de nomenclatura:**

- Cada nó precisa de um ícone **Pequeno** e **Grande**.
- As chaves de recurso usam o formato `{FullyQualifiedNodeName}.Small` e `{FullyQualifiedNodeName}.Large`.
- Faça a correspondência com o nome de tipo totalmente qualificado que o Dynamo usa para o nó (por exemplo, `MyCompany.MyPackage.Nodes.MyNode`).
- Use **exatamente as mesmas maiúsculas e minúsculas** nos nomes de arquivos e caminhos `.resx` – as compilações no Linux diferenciam maiúsculas de minúsculas.

### 2\. Atualizar o arquivo `.resx`

Substitua entradas `Bitmap` incorporadas por entradas `ResXFileRef` apontando para os arquivos PNG.

**Antes (não funciona no .NET 10):**

```xml
<assembly alias="System.Drawing" name="System.Drawing, Version=4.0.0.0, ..." />
<data name="MyCompany.MyPackage.MyNode.Large"
      type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>
    iVBORw0KGgoAAAANSUhEUgAA...
  </value>
</data>
```

**Depois (compatível com .NET 10):**

```xml
<assembly alias="System.Windows.Forms"
          name="System.Windows.Forms, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089" />
<data name="MyCompany.MyPackage.MyNode.Large"
      type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\MyCompany.MyPackage.MyNode.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="MyCompany.MyPackage.MyNode.Small"
      type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\MyCompany.MyPackage.MyNode.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

> **Dica:** No Visual Studio, abra `MyPackageImages.resx`, remova as imagens incorporadas antigas e arraste os arquivos PNG para o editor de recursos. O VS gera automaticamente as entradas `ResXFileRef`.

### 3\. Confirmar o destino da compilação (`.csproj`)

A etapa de compilação da DLL de personalização permanece inalterada. Verifique se o `.csproj` ainda contém algo como:

```xml
<Target Name="GenerateFiles" AfterTargets="ResolveSateliteResDeps"
        Condition="$(RuntimeIdentifier.Contains('win'))">
  <GenerateResource SdkToolsPath="$(TargetFrameworkSDKToolsDirectory)"
                    UseSourcePath="true"
                    Sources="$(ProjectDir)MyPackageImages.resx"
                    OutputResources="$(ProjectDir)MyPackageImages.resources" />
  <AL SdkToolsPath="$(TargetFrameworkSDKToolsDirectory)"
     TargetType="library"
     EmbedResources="$(ProjectDir)MyPackageImages.resources"
     OutputAssembly="$(OutDir)MyPackage.customization.dll"
     Version="%(AssemblyInfo.Version)" />
</Target>
```

Também faça a atualização da estrutura de destino:

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\. Atualizar o código personalizado de carregamento de ícones (se houver)

A maioria dos pacotes depende do carregamento de ícones integrado do Dynamo e não precisa de alterações de código. Se o pacote carregar ícones diretamente de um `ResourceManager`, atualize a desserialização.

**Antes:**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**Depois:**

```csharp
using System.Drawing;
using System.IO;
using System.Resources;

var rm = new ResourceManager("MyPackageImages", customizationAssembly);
Bitmap bitmap = null;

var imageBytes = rm.GetObject("MyCompany.MyPackage.MyNode.Small") as byte[];
if (imageBytes != null)
{
    using var ms = new MemoryStream(imageBytes);
    bitmap = new Bitmap(ms);
}
```

Para codificação base64 (por exemplo, uma vista de biblioteca baseada na Web):

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

Isso corresponde a como o Dynamo carrega ícones internamente a partir do [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478).

### 5\. Recompilar e verificar

1. Recompile o pacote no SDK do .NET 10.
2. Confirme que `MyPackage.customization.dll` é produzido em `bin/`.
3. Instale o pacote no Dynamo 4.0 Sandbox.
4. Verifique se os ícones aparecem na biblioteca para todos os nós.
5. Se você oferecer suporte a compilações entre plataformas, verifique se os nomes de arquivo PNG correspondem exatamente aos caminhos `.resx` (diferenciam maiúsculas de minúsculas).

---

## Exemplo mínimo completo

**Layout do projeto:**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx` (trecho):**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj` (trecho):**

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0-windows</TargetFramework>
    <UseWPF>true</UseWPF>
  </PropertyGroup>

  <Target Name="GenerateCustomizationDll" AfterTargets="Build"
          Condition="$(RuntimeIdentifier.Contains('win'))">
    <GenerateResource SdkToolsPath="$(TargetFrameworkSDKToolsDirectory)"
                      UseSourcePath="true"
                      Sources="$(ProjectDir)SamplePackageImages.resx"
                      OutputResources="$(ProjectDir)SamplePackageImages.resources" />
    <AL SdkToolsPath="$(TargetFrameworkSDKToolsDirectory)"
       TargetType="library"
       EmbedResources="$(ProjectDir)SamplePackageImages.resources"
       OutputAssembly="$(OutDir)SamplePackage.customization.dll"
       Version="1.0.0.0" />
  </Target>
</Project>
```

**Layout do pacote publicado:**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## Solução de problemas

| Sintoma | Causa provável | Correção |
|--------|--------------|-----|
| A compilação falha em `GenerateResource` | Entradas antigas de `Bitmap` incorporadas permanecem | Converta todas as entradas de ícones para `ResXFileRef` |
| Ícones ausentes no tempo de execução, sem erro de compilação | `customization.dll` obsoleta da compilação pré-migração | Limpe e recompile; publique o pacote novamente |
| Os ícones funcionam no Windows, mas falham na CI do Linux | Incompatibilidade de maiúsculas e minúsculas entre o caminho `.resx` e o nome do arquivo PNG | Alinhe exatamente o uso de maiúsculas e minúsculas |
| `InvalidCastException` em `GetObject()` | O código ainda converte para `Bitmap` | Leia `byte[]` e crie `Bitmap` usando `MemoryStream` |
| Ícone incorreto/padrão mostrado | A chave do recurso não corresponde ao nome do nó | Use o nome totalmente qualificado do nó + o sufixo `.Small`/`.Large` |

## O que não fazer

- Não tente reativar o `BinaryFormatter` – ele é removido do .NET 10 por padrão.
- Não incorpore novos ícones como `System.Drawing.Bitmap` em arquivos `.resx`.
- Não omita a `customization.dll` da pasta `bin/` publicada.

## Referências

- [Migração do Dynamo para o .NET 10 (PR #16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [Pesquisa inicial sobre migração de ícones (PR #15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft: BinaryFormatter removido no .NET 10](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft: Criar arquivos de recursos](https://learn.microsoft.com/en-us/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Recursos do desenvolvedor do Dynamo](https://developer.dynamobim.org/)
