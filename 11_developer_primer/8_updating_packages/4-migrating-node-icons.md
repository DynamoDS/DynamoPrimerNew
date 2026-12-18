# 移轉 .NET 10 的節點圖示

## 概述

Dynamo 4.0 在 .NET 10 上執行。如果您的套件包含節點圖示，可能需要更新這些圖示的儲存方式。仍使用舊圖示格式的套件可能無法建置，或者圖標可能不會出現在節點資源庫中。

本指南將說明變更的內容、原因，以及如何更新套件。

## 為什麼圖示壞了

Dynamo 套件中的節點圖示儲存在 `*Images.resx` 檔案中、編譯成 `YourPackage.customization.dll`，然後由 Dynamo 在執行階段載入。

過去，許多套件會將圖示當作 `System.Drawing.Bitmap` 物件嵌入在 `.resx` 檔案內。該格式依賴 `BinaryFormatter` 進行序列化。但 **`BinaryFormatter` 已從 .NET 10 中移除**，因此：

- **建置期間：**`GenerateResource` 處理舊的 `.resx` 項目時，可能會失敗。
- **執行階段：**Dynamo 嘗試載入圖示時，可能會擲出 `ResourceManager.GetObject()`。

Dynamo 的內建資源庫在 [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) 中已經透過**完全避開 `BinaryFormatter`** 的方式移轉 — 圖示現在透過 `ResXFileRef` 儲存為原始 PNG `byte[]` 資料，而不是序列化的 `Bitmap` 物件。

沒有可直接替換 `BinaryFormatter` 的方式。支援的方法是將圖示資源移轉為新格式。

## 誰需要採取行動

如果您的套件出現以下情況，則需要移轉：

- 目標是 Dynamo 4.0 / .NET 10 **且**
- 有類似下列內容的 `YourPackageImages.resx` (或類似的檔案)：

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

您**不需要**變更：

- 字串本地化 `.resx` 檔案 (`Properties/Resources.resx`) — 這些檔案不受影響。
- 沒有節點圖示的套件。
- 整體 `*.customization.dll` 流程 — 只有 `.resx` 內的**內容格式**會變更。

## Dynamo 載入圖示的方式 (不變)

載入流程和之前一樣：

1. 您的節點資源庫會建置 `YourPackage.dll`。
2. 建置後步驟會編譯 `YourPackageImages.resx` → `YourPackage.customization.dll`。
3. 這兩個 DLL 都放在 `package/bin/` 中。
4. Dynamo 透過 `ResourceManager("{AssemblyName}Images", customizationAssembly)` 載入圖示。

變更的是儲存在資源組合中的**資料類型**：`byte[]` (PNG 位元組)，而不是序列化的 `Bitmap`。

---

## 移轉步驟

### 1\.將圖示擷取為 PNG 檔案

針對 `.resx` 中每個嵌入的圖示，另存成獨立的 `.png` 檔。典型配置：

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

**命名規則：**

- 每個節點都需要一個**小**圖示和**大**圖示。
- 資源碼使用 `{FullyQualifiedNodeName}.Small` 和 `{FullyQualifiedNodeName}.Large` 格式。
- 符合 Dynamo 用於節點的完整類型名稱 (例如 `MyCompany.MyPackage.Nodes.MyNode`)。
- 在檔名和 `.resx` 路徑中使用**精確大小寫** — Linux 建置版本區分大小寫。

### 2\.更新 `.resx` 檔案

將嵌入的 `Bitmap` 項目取代為指向 PNG 檔案的 `ResXFileRef` 項目。

**之前 (在 .NET 10 上無法運作)：**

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

**之後 (與 .NET 10 相容)：**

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

> **秘訣：**在 Visual Studio 中，開啟 `MyPackageImages.resx`，移除舊的嵌入式影像，然後將 PNG 檔案拖曳到資源編輯器中。VS 會自動產生 `ResXFileRef` 項目。

### 3\.確認建置目標 (`.csproj`)

自訂 DLL 建置步驟不變。確保您的 `.csproj` 仍包含類似以下內容：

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

同時更新您的目標架構：

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\.更新自訂圖示載入程式碼 (如果有)

大多數套件都依賴 Dynamo 的內建圖示載入功能，不需要變更程式碼。如果您的套件直接從 `ResourceManager` 載入圖示，請更新還原序列化。

**之前：**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**之後：**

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

對於 base64 編碼 (例如網頁式資源庫視圖)：

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

這符合 [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) 中 Dynamo 在內部載入圖示的方式。

### 5\.重新建置並驗證

1. 在 .NET 10 SDK 上重新建置套件。
2. 確認在 `bin/` 中產生了 `MyPackage.customization.dll`。
3. 在 Dynamo 4.0 Sandbox 中安裝套件。
4. 檢查資源庫中是否出現所有節點的圖示。
5. 如果您支援跨平台建置，請確認 PNG 檔名完全符合 `.resx` 路徑 (區分大小寫)。

---

## 完成最小範例

**專案配置：**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx` (節錄)：**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj` (節錄)：**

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

**已發佈的套件配置：**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## 疑難排解

| 症狀 | 可能的原因 | 修復方式 |
|--------|--------------|-----|
| 在 `GenerateResource` 建置失敗 | 還是有舊的嵌入式 `Bitmap` 項目 | 將所有圖示項目轉換為 `ResXFileRef` |
| 執行階段缺少圖示，但沒有建置錯誤 | 移轉前建置有過時的 `customization.dll` | 清理並重新建置；重新發佈套件 |
| 圖示在 Windows 上有作用，但在 Linux CI 上無法運作 | `.resx` 路徑與 PNG 檔名的大小寫不相符 | 大小寫需完全一致 |
| 在 `GetObject()` 發生 `InvalidCastException` | 程式碼仍轉型為 `Bitmap` | 讀取 `byte[]` 並從 `MemoryStream` 建構 `Bitmap` |
| 顯示錯誤/預設的圖示 | 資源碼不符合節點名稱 | 使用完整節點名稱 + `.Small`/`.Large` 字尾 |

## 不該做什麼

- 請勿嘗試重新啟用 `BinaryFormatter` — 在 .NET 10 中已刻意移除。
- 請勿在 `.resx` 檔案中將新圖示嵌入為 `System.Drawing.Bitmap`。
- 請勿在已發佈的 `bin/` 資料夾中省略 `customization.dll`。

## 參考

- [Dynamo .NET 10 移轉 (PR #16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [初始圖示移轉搜尋 (PR #15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft：在 .NET 10 中已移除 BinaryFormatter](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft：建立資源檔案](https://learn.microsoft.com/en-us/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Dynamo 開發人員資源](https://developer.dynamobim.org/)
