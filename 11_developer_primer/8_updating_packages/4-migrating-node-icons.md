# .NET 10 向けノード アイコンの移行

## 概要

Dynamo 4.0 は .NET 10 で動作します。パッケージにノード アイコンが含まれている場合は、それらのアイコンの保存方法を更新する必要がある可能性があります。古いアイコン形式を引き続き使用するパッケージは、ビルドに失敗したり、アイコンがノード ライブラリに表示されない可能性があります。

このガイドでは、パッケージの変更内容、変更理由、および更新方法について説明します。

## アイコンが機能しなくなった理由

Dynamo パッケージ内のノード アイコンは、`*Images.resx` ファイルに保存され、`YourPackage.customization.dll` にコンパイルされた後、実行時に Dynamo によってロードされます。

従来、多くのパッケージでは、`.resx` ファイル内に `System.Drawing.Bitmap` オブジェクトとしてアイコンが埋め込まれていました。この形式では、シリアル化に `BinaryFormatter` が使用されます。**`BinaryFormatter` は .NET 10 で削除されたため**、次のような問題が発生する可能性があります。

- **ビルド時:** 古い `.resx` エントリを処理するときに `GenerateResource` が失敗する可能性があります。
- **実行時:** Dynamo がアイコンをロードしようとすると、`ResourceManager.GetObject()` がスローする可能性があります。

Dynamo の組み込みライブラリは、[\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) で **`BinaryFormatter` を完全に回避するように**移行されました。アイコンは、シリアル化された `Bitmap` オブジェクトとしてではなく、`ResXFileRef` を介して生の PNG `byte[]` データとして保存されるようになりました。

`BinaryFormatter` をそのまま置き換えられる代替手段はありません。サポートされている方法は、アイコン リソースを新しい形式に移行することです。

## 対応が必要なケース

パッケージが次に該当する場合は、移行する必要があります。

- Dynamo 4.0 / .NET 10 をターゲットとしている、**もしくは**
- 次のようなエントリを含む `YourPackageImages.resx`(または類似のもの)がある。

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

以下については、変更は**不要**です。

- 文字列ローカライズ用 `.resx` ファイル(`Properties/Resources.resx`): これらは影響を受けません。
- ノード アイコンを含まないパッケージ。
- `*.customization.dll` のパイプライン全体: 変更されるのは、`.resx` 内の**コンテンツ形式**のみです。

## Dynamo によるアイコンのロード方法(変更なし)

ロードのパイプラインは以前と同じです。

1. ノード ライブラリによって `YourPackage.dll` ビルドされます。
2. ビルド後のステップで、`YourPackageImages.resx` が `YourPackage.customization.dll` にコンパイルされます。
3. 両方の DLL が `package/bin/` に配置されます。
4. Dynamo は、`ResourceManager("{AssemblyName}Images", customizationAssembly)` を介してアイコンをロードします。

変更されたのは、リソース アセンブリに格納される**データのタイプ**です。シリアル化された `Bitmap` ではなく、`byte[]`(PNG バイト)が格納されます。

---

## 移行の手順

### 1\.アイコンを PNG ファイルとして抽出する

`.resx` に埋め込まれた各アイコンを、独立した `.png` ファイルとして保存します。一般的なレイアウトは以下のとおりです。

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

**命名規則:**

- 各ノードには、**小さい**アイコンと**大きい**アイコンが必要です。
- リソース キーには、`{FullyQualifiedNodeName}.Small` および `{FullyQualifiedNodeName}.Large` の形式を使用します。
- ノードに対して Dynamo が使用する完全修飾タイプ名(例: `MyCompany.MyPackage.Nodes.MyNode`)と一致させてください。
- ファイル名と `.resx` パスでは、**大文字と小文字を正確に一致させてください**。Linux ビルドでは大文字と小文字が区別されます。

### 2\.`.resx` ファイルを更新する

埋め込まれた `Bitmap` エントリを、PNG ファイルを参照する `ResXFileRef` エントリに置き換えます。

**変更前(.NET 10 では機能しません):**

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

**変更後(.NET 10 に対応):**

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

> **ヒント:** Visual Studio で `MyPackageImages.resx` を開き、古い埋め込みイメージを削除してから、PNG ファイルをリソース エディタにドラッグします。これにより、VS によって `ResXFileRef` エントリが自動的に生成されます。

### 3\.ビルド ターゲット(`.csproj`)を確認する

カスタマイズ DLL のビルド ステップに変更はありません。`.csproj` に、次のような内容が残っていることを確認します。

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

また、ターゲット フレームワークも更新してください。

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\.カスタム アイコン ロード コードを更新する(該当する場合)

ほとんどのパッケージは、Dynamo 組み込みのアイコン ロード機能に依存しているため、コードを変更する必要はありません。パッケージが `ResourceManager` から直接アイコンをロードしている場合は、逆シリアル化処理を更新してください。

**変更前:**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**処理後:**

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

base64 エンコーディングの場合(例: Web ベースのライブラリ ビュー):

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

これは、[\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) 時点での、Dynamo が内部的にアイコンをロードする方法と一致しています。

### 5\.再ビルドおよび検証

1. .NET 10 SDK でパッケージを再ビルドします。
2. `MyPackage.customization.dll` が `bin/` 内に生成されていることを確認します。
3. Dynamo 4.0 Sandbox にパッケージをインストールします。
4. すべてのノードのアイコンがライブラリに表示されることを確認します。
5. クロスプラットフォーム ビルドをサポートしている場合は、PNG ファイルの名前が `.resx` のパスと正確に一致していることを確認します(大文字と小文字を区別)。

---

## 最小限の完全な例

**プロジェクト レイアウト:**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx` (抜粋):**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj` (抜粋):**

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

**パブリッシュされたパッケージ レイアウト:**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## トラブルシューティング

| 症状 | 考えられる原因 | 修正 |
|--------|--------------|-----|
| `GenerateResource` でビルドが失敗する | 古い埋め込み `Bitmap` エントリが残っている | すべてのアイコン エントリを `ResXFileRef` に変換する |
| ビルド エラーは発生しないが、実行時にアイコンが表示されない | 移行前のビルドで作成された古い `customization.dll` が残っている | クリーンおよび再ビルドを実行し、パッケージを再パブリッシュする |
| アイコンが Windows では動作するが、Linux CI では動作しない | `.resx` のパスと PNG ファイル名の大文字、小文字が一致していない | 大文字、小文字を正確に一致させる |
| `GetObject()` で `InvalidCastException` が発生する | コードが依然として `Bitmap` へキャストしている | `byte[]` を読み込み、`MemoryStream` から `Bitmap` を作成する |
| 誤ったアイコンや既定のアイコンが表示される | リソース キーがノード名と一致していない | 完全修飾ノード名 + `.Small`/`.Large` 接尾辞を使用する |

## 禁止事項

- `BinaryFormatter` を再度有効しようとしないでください。.NET 10 では設計上削除されています。
- 新しいアイコンを `System.Drawing.Bitmap` として `.resx` ファイルに埋め込まないでください。
- パブリッシュされた `bin/` フォルダから `customization.dll` を削除しないでください。

## 参照

- [Dynamo .NET 10 移行(PR #16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [アイコン移行に関する初期調査(PR #15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft: .NET 10 における BinaryFormatter の削除](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft: リソース ファイルの作成](https://learn.microsoft.com/en-us/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Dynamo 開発者用リソース](https://developer.dynamobim.org/)
