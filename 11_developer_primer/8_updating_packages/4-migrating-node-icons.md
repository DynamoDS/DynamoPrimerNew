# .NET 10용 노드 아이콘 마이그레이션

## 개요

Dynamo 4.0은 .NET 10에서 실행됩니다. 패키지에 노드 아이콘이 포함된 경우 해당 아이콘이 저장되는 방식을 업데이트해야 할 수 있습니다. 이전 아이콘 형식을 계속 사용하는 패키지는 빌드에 실패하거나 노드 라이브러리에 해당 아이콘이 나타나지 않을 수 있습니다.

이 안내서에서는 변경된 사항, 이유 및 패키지 업데이트 방법에 대해 설명합니다.

## 아이콘이 깨지는 이유

Dynamo 패키지의 노드 아이콘은 `*Images.resx` 파일에 저장되고 `YourPackage.customization.dll`로 컴파일된 다음, 런타임 시 Dynamo에 의해 로드됩니다.

지금까지 많은 패키지가 아이콘을 `.resx` 파일 내에 `System.Drawing.Bitmap` 객체로 포함했습니다. 이 형식은 직렬화를 위해 `BinaryFormatter`를 사용합니다. **`BinaryFormatter`는 .NET 10에서 제거되었으므로** 다음과 같습니다.

- **빌드 타임:** 이전 `.resx` 항목을 처리할 때 `GenerateResource`가 실패할 수 있습니다.
- **런타임:** Dynamo가 아이콘을 로드하려고 할 때 `ResourceManager.GetObject()`에서 예외가 발생할 수 있습니다.

Dynamo의 기본 제공 라이브러리가 [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478)에서 **`BinaryFormatter`를 전혀 사용하지 않는 방식으로** 마이그레이션되었습니다. 이제 아이콘이 직렬화된 `Bitmap` 객체가 아니라 `ResXFileRef`를 통해 원시 PNG `byte[]` 데이터로 저장됩니다.

별도의 코드 변경 없는 `BinaryFormatter` 대체 방법은 없습니다. 지원되는 접근 방식은 아이콘 리소스를 새 형식으로 마이그레이션하는 것입니다.

## 조치가 필요한 사용자

패키지가 다음과 같은 경우 마이그레이션해야 합니다.

- Dynamo 4.0/.NET 10을 대상으로 합니다. **그리고**
- 다음과 같은 항목이 있는 `YourPackageImages.resx`(또는 이와 유사한 항목)를 포함합니다.

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

다음 항목은 변경할 필요가 **없습니다**.

- 문자열 현지화 `.resx` 파일(`Properties/Resources.resx`) — 영향을 받지 않습니다.
- 노드 아이콘이 없는 패키지.
- 전체 `*.customization.dll` 파이프라인, 즉 `.resx` 내부의 **컨텐츠 형식**만 변경됩니다.

## Dynamo에서 아이콘을 로드하는 방법(변경되지 않음)

로드 파이프라인은 다음이 수행되기 전과 동일합니다.

1. 노드 라이브러리가 `YourPackage.dll`을 작성합니다.
2. 빌드 후 단계에서 `YourPackageImages.resx`가 `YourPackage.customization.dll`로 컴파일됩니다.
3. 두 DLL은 모두 `package/bin/`에 배치됩니다.
4. Dynamo는 `ResourceManager("{AssemblyName}Images", customizationAssembly)`를 통해 아이콘을 로드합니다.

변경된 것은 직렬화된 `Bitmap`이 아니라 리소스 어셈블리에 저장된 **데이터 유형**인 `byte[]`(PNG 바이트)입니다.

---

## 마이그레이션 단계

### 1\. 아이콘을 PNG 파일로 추출

`.resx`에 포함된 각 아이콘에 대해 독립형 `.png` 파일로 저장합니다. 일반적인 배치:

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

**명명 규칙:**

- 각 노드에는 **Small** 및 **Large** 아이콘이 있어야 합니다.
- 리소스 키는 `{FullyQualifiedNodeName}.Small` 및 `{FullyQualifiedNodeName}.Large` 형식을 사용합니다.
- Dynamo 노드에 사용하는 완전히 정규화된 유형 이름(예: `MyCompany.MyPackage.Nodes.MyNode`)과 일치합니다.
- 파일 이름과 `.resx` 경로에 **정확한 대소문자**를 사용합니다. Linux 빌드는 대소문자를 구분합니다.

### 2\. `.resx` 파일 업데이트

포함된 `Bitmap` 항목을 PNG 파일을 가리키는 `ResXFileRef` 항목으로 대체합니다.

**이전(.NET 10에서는 작동하지 않음):**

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

**이후(.NET 10과 호환):**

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

> **팁:** Visual Studio에서 `MyPackageImages.resx`를 열고, 이전에 포함된 이미지를 제거한 다음, PNG 파일을 리소스 편집기로 끌어옵니다. VS는 `ResXFileRef` 항목을 자동으로 생성합니다.

### 3\. 빌드 대상(`.csproj`) 확인

사용자화 DLL 빌드 단계는 변경되지 않습니다. `.csproj`에 다음과 같은 항목이 포함되어 있는지 확인합니다.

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

또한 대상 프레임워크를 업데이트합니다.

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\. 사용자 아이콘 로드 코드(있는 경우) 업데이트

대부분의 패키지는 Dynamo의 기본 제공 아이콘 로드를 사용하며, 코드를 변경할 필요가 없습니다. 패키지가 `ResourceManager`에서 직접 아이콘을 로드하는 경우 역직렬화를 업데이트합니다.

**이전:**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**이후:**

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

base64 인코딩의 경우(예: 웹 기반 라이브러리 뷰):

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

이것은 [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) 현재, Dynamo가 내부적으로 아이콘을 로드하는 방법과 일치합니다.

### 5 재구성 및 확인

1. .NET 10 SDK에서 패키지를 재구성합니다.
2. `MyPackage.customization.dll`이 `bin/`에서 생성되는지 확인합니다.
3. Dynamo 4.0 Sandbox에 패키지를 설치합니다.
4. 모든 노드에 대한 아이콘이 라이브러리에 나타나는지 확인합니다.
5. 교차 플랫폼 빌드를 지원하는 경우 PNG 파일 이름이 `.resx` 경로와 정확히 일치하는지 확인합니다(대소문자 구분).

---

## 전체 최소 예제

**프로젝트 배치:**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx`(발췌한 내용):**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj`(발췌한 내용):**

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

**게시된 패키지 배치:**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## 문제 해결

| 증상 | 가능한 원인 | 수정 |
|--------|--------------|-----|
| `GenerateResource`에 대해 빌드 실패 | 이전에 포함된 `Bitmap` 항목이 남아 있음 | 모든 아이콘 항목을 `ResXFileRef`로 변환 |
| 런타임 시 아이콘 누락, 빌드 오류 없음 | 마이그레이션 전 빌드의 오래된 `customization.dll` | 정리 및 재구성, 패키지 다시 게시 |
| Windows에서는 아이콘 작동, Linux CI에서는 실패 | `.resx` 경로와 PNG 파일 이름의 대소문자가 불일치 | 대/소문자를 정확히 정렬 |
| `GetObject()`에 대해 `InvalidCastException` 발생 | 코드가 여전히 `Bitmap`으로 캐스팅 | `MemoryStream`에서 `byte[]` 읽기 및 `Bitmap` 구성 |
| 잘못된/기본 아이콘 표시 | 리소스 키가 노드 이름과 일치하지 않음 | 정규화된 노드 이름 + `.Small`/`.Large` 접미사 사용 |

## 하지 말아야 할 작업

- `BinaryFormatter`를 다시 활성화하지 마십시오. .NET 10에서는 제거되도록 설계되었습니다.
- 새 아이콘을 `.resx` 파일에 `System.Drawing.Bitmap`으로 포함하지 마십시오.
- 게시된 `bin/` 폴더에서 `customization.dll`을 생략하지 마십시오.

## 참조 무시

- [Dynamo .NET 10 마이그레이션(PR #16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [초기 아이콘 마이그레이션 연구(PR #15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft: .NET 10에서 BinaryFormatter가 제거됨](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft: 리소스 파일 작성](https://learn.microsoft.com/en-us/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Dynamo 개발자 리소스](https://developer.dynamobim.org/)
