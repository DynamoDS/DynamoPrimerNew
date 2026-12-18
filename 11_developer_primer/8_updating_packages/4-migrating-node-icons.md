# 移植 .NET 10 的节点图标

## 概述

Dynamo 4.0 在 .NET 10 上运行。如果软件包包含节点图标，则可能需要更新这些图标的存储方式。仍使用旧图标格式的软件包可能无法构建，或者图标可能不会显示在节点库中。

本指南介绍了更改的内容、原因以及如何更新软件包。

## 为什么图标会显示异常

Dynamo 软件包中的节点图标存储在 `*Images.resx` 文件 中，编译为 `YourPackage.customization.dll`，并在运行时由 Dynamo 加载。

过去，许多软件包都将图标作为 `System.Drawing.Bitmap` 对象嵌入到 `.resx` 文件内。该格式依赖于 `BinaryFormatter` 进行序列化。**`BinaryFormatter` 已在 .NET 10** 中删除，因此：

- **构建时间：**`GenerateResource` 处理旧 `.resx` 条目时可能会失败。
- **运行时：**`ResourceManager.GetObject()`Dynamo 尝试加载图标时可能会引发。

Dynamo 的内置库已在 [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) 中移植，方法是**完全避免 `BinaryFormatter`**，图标现在通过 `ResXFileRef` 存储为原始 PNG `byte[]` 数据，而不是序列化的 `Bitmap` 对象。

没有可直接替换 `BinaryFormatter` 的替代方案。支持的方法是将图标资源移植为新格式。

## 谁需要采取行动

如果您的包符合以下情况，则需要移植：

- 面向 Dynamo 4.0 / .NET 10，**并且**
- 具有类似以下条目的 `YourPackageImages.resx`（或类似文件）：

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

您**不**需要更改：

- 字符串本地化 `.resx` 文件 (`Properties/Resources.resx`) — 这些文件不受影响。
- 没有节点图标的软件包。
- 整体 `*.customization.dll` 工作流程 — 只有 `.resx` 内的**内容格式**发生更改。

## Dynamo 如何加载图标（未更改）

加载工作流程和以前一样：

1. 您的节点库会构建 `YourPackage.dll`。
2. 构建后步骤会编译 `YourPackageImages.resx` → `YourPackage.customization.dll`。
3. 两个 DLL 都放置在 `package/bin/` 中。
4. Dynamo 通过 `ResourceManager("{AssemblyName}Images", customizationAssembly)` 加载图标。

发生变化的是存储在资源程序集中的**数据类型**：`byte[]`（PNG 字节），而不是序列化的 `Bitmap`。

---

## 移植步骤

### 1\.将图标提取为 PNG 文件

对于 `.resx` 中嵌入的每个图标，将其另存为独立 `.png` 文件。典型的布局：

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

**命名规则：**

- 每个节点都需要一个**小**和**大**图标。
- 资源键使用格式 `{FullyQualifiedNodeName}.Small` 和 `{FullyQualifiedNodeName}.Large`。
- 匹配 Dynamo 用于节点的完全限定类型名称（例如 `MyCompany.MyPackage.Nodes.MyNode`）。
- 在文件名和 `.resx` 路径使用**完全一致的大小写** — Linux 内部版本区分大小写。

### 2\.更新 `.resx` 文件

将嵌入的 `Bitmap` 条目替换为指向 PNG 文件的 `ResXFileRef` 条目。

**之前（不适用于 .NET 10）：**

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

**之后（与 .NET 10 兼容）：**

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

> **提示：**在 Visual Studio 中，打开 `MyPackageImages.resx`，删除旧的嵌入图像，然后将 PNG 文件拖动到资源编辑器中。VS 会自动生成 `ResXFileRef` 条目。

### 3\.确认构建目标 (`.csproj`)

自定义 dll 构建步骤保持不变。确保 `.csproj` 仍包含类似以下的内容：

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

此外，还要更新您的目标框架：

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\.更新自定义图标加载代码（如有）

大多数软件包依赖于 Dynamo 的内置图标加载，无需更改代码。如果您的软件包直接从 `ResourceManager` 加载图标，请更新反序列化。

**之前：**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**之后：**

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

对于 base64 编码（例如，基于 Web 的库视图）：

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

这与自 [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) 起 Dynamo 在内部加载图标的方式一致。

### 5\.重新生成并验证

1. 在 .NET 10 SDK 上重新生成包。
2. 确认 `MyPackage.customization.dll` 是在 `bin/` 中生成的。
3. 在 Dynamo 4.0 沙盒中安装软件包。
4. 检查所有节点的图标是否都显示在库中。
5. 如果您支持跨平台版本，请验证 PNG 文件名称是否与 `.resx` 路径完全匹配（区分大小写）。

---

## 完整的最小示例

**项目布局：**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx`（摘录）：**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj`（摘录）：**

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

**已发布的软件包布局：**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## 故障排除

| 故障表现 | 可能的原因 | 修复 |
|--------|--------------|-----|
| 在 `GenerateResource` 上构建失败 | 旧的嵌入式 `Bitmap` 条目仍然存在 | 将所有图标条目转换为 `ResXFileRef` |
| 运行时缺少图标，无构建错误 | 移植前构建留下的过时 `customization.dll` | 清理并重新生成，然后重新发布包 |
| 图标在 Windows 上正常工作，在 Linux CI 上失败 | `.resx` 路径与 PNG 文件名的大小写不匹配 | 完全匹配大小写 |
| `InvalidCastException` 在 `GetObject()` 上 | 代码仍强制转换为 `Bitmap` | 读取 `byte[]` 并从 `MemoryStream` 构造 `Bitmap` |
| 显示错误或默认图标 | 资源密钥与节点名称不匹配 | 使用完全限定的节点名 + `.Small`/`.Large` 后缀 |

## 不该做什么

- 请勿尝试重新启用 `BinaryFormatter`，它已在 .NET 10 中按设计移除。
- 请勿在 `.resx` 文件中将新图标嵌入为 `System.Drawing.Bitmap`。
- 请勿在已发布的 `bin/` 文件夹中遗漏 `customization.dll`。

## 参考

- [Dynamo .NET 10 移植 (PR #16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [初始图标移植研究 (PR #15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft：在 .NET 10 中删除了 BinaryFormatter](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft：创建资源文件](https://learn.microsoft.com/en-us/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Dynamo 开发人员资源](https://developer.dynamobim.org/)
