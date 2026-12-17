# Migrace ikon uzlů pro .NET 10

## Přehled

Aplikace Dynamo 4.0 využívá rozhraní .NET 10. Pokud balíček obsahuje ikony uzlů, možná bude nutné aktualizace způsobu jejich ukládání. Balíčky, které stále používají starý formát ikon, se nemusí podařit sestavit, případně se ikony nemusí zobrazit v knihovně uzlů.

Tato příručka vysvětluje, co se změnilo, proč a jak balíček aktualizovat.

## Proč se ikony rozbily

Ikony uzlů v balíčcích Dynamo jsou uloženy v souboru `*Images.resx`, zkompilovány do `YourPackage.customization.dll` a načteny za běhu pomocí Dynamo.

V minulosti mnoho balíčků vkládalo ikony jako `System.Drawing.Bitmap` objekty uvnitř souboru `.resx`. Tento formát spoléhá na `BinaryFormatter` pro serializaci. **`BinaryFormatter` byl odebrán v .NET 10**, takže:

- **Doba vytváření:** `GenerateResource` může selhat při zpracování starých záznamů `.resx`.
- **Runtime:** `ResourceManager.GetObject()` může vyvolat při pokusu Dynamo načíst ikony.

Vestavěné knihovny Dynamo byly migrovány v [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) **zcela se vyhnuly `BinaryFormatter`** – ikony jsou nyní uloženy jako nezpracovaná data PNG `byte[]` prostřednictvím `ResXFileRef`, nikoli jako serializované objekty `Bitmap`.

Neexistuje žádná náhrada `BinaryFormatter` drop-in. Podporovaným přístupem je migrace zdrojů ikon do nového formátu.

## Kdo musí jednat

Migraci je nutné provést v případě, že váš balíček:

- Cíle Dynamo 4.0 / .NET 10, **a**
- Má `YourPackageImages.resx` (nebo podobný) s položkami jako:

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

Nemusíte **nic** měnit:

- Soubory lokalizačních řetězců `.resx` (`Properties/Resources.resx`) – tyto soubory nejsou ovlivněny.
- Balíčky bez ikon uzlů.
- Celkový produkční řetězec `*.customization.dll` – změní se pouze **formát obsahu** v `.resx`.

## Jak aplikace Dynamo načítá ikony (nezměněno)

Nakládací produkční řetězec je stejný jako předtím:

1. Vaše knihovna uzlů vytvoří `YourPackage.dll`.
2. Krok po sestavení zkompiluje `YourPackageImages.resx` → `YourPackage.customization.dll`.
3. Obě knihovny DLL jsou umístěny v `package/bin/`.
4. Dynamo načte ikony prostřednictvím `ResourceManager("{AssemblyName}Images", customizationAssembly)`.

Změnil se **typ dat** uložený ve zdrojové sestavě: `byte[]` (bajty PNG) namísto serializovaných `Bitmap`.

---

## Kroky migrace

### 1\. Extrahování ikon jako soubory PNG

Každou vloženou ikonu v `.resx` uložte jako soubor samostatná `.png`. Typické rozvržení:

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

**Pravidla pojmenování:**

- Každý uzel musí být označen ikonou **Malý** a **Velký**.
- Zdrojové klíče používají formát `{FullyQualifiedNodeName}.Small` a `{FullyQualifiedNodeName}.Large`.
- Porovnejte s plně kvalifikovaným názvem typu, který Dynamo používá pro daný uzel (například `MyCompany.MyPackage.Nodes.MyNode`).
- V názvech souborů a cestách `.resx` používejte **přesná malá a velká písmena** – v sestaveních Linuxu se rozlišují malá a velká písmena.

### 2\. Aktualizace souboru `.resx`

Nahraďte vložené položky `Bitmap` položkami `ResXFileRef` ukazujícími na soubory PNG.

**Před (nefunguje v rozhraní .NET 10):**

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

**Po (kompatibilní s rozhraním .NET 10):**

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

> **Tip:** V sadě Visual Studio otevřete `MyPackageImages.resx`, odeberte staré vložené obrázky a pak přetáhněte soubory PNG do editoru prostředků. VS generuje položky `ResXFileRef` automaticky.

### 3\. Potvrzení cíle sestavení (`.csproj`)

Krok sestavení vlastní knihovny dll se nezmění. Ujistěte se, že `.csproj` stále obsahuje něco jako:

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

Také aktualizujte cílovou architekturu:

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\. Aktualizace vlastního kódu pro načítání ikon (pokud existuje)

Většina balíčků spoléhá na načítání vestavěných ikon aplikace Dynamo a není třeba měnit kód. Pokud balíček načítá ikony přímo z `ResourceManager`, aktualizujte deserializaci.

**Předtím:**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**Poté:**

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

Pro kódování base64 (např. webové zobrazení knihovny):

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

To odpovídá způsobu interního načítání ikon Dynamo jako [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478).

### 5\. Znovu vytvořit a ověřit

1. Znovu sestavte balíček v sadě .NET 10 SDK.
2. Potvrďte, že je `MyPackage.customization.dll` vytvořeno v `bin/`.
3. Nainstalujte balíček v aplikaci Dynamo 4.0 Sandbox.
4. Zkontrolujte, zda se ikony zobrazují v knihovně u všech uzlů.
5. Pokud podporujete sestavení pro různé platformy, ověřte, zda názvy souborů PNG přesně odpovídají cestám `.resx` (rozlišují se malá a velká písmena).

---

## Úplný minimální příklad

**Rozvržení projektu:**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx` (výňatek):**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj` (výňatek):**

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

**Publikované rozvržení balíčku:**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## Řešení potíží

| Příznak | Pravděpodobná příčina | Oprava |
|--------|--------------|-----|
| Sestavení se nezdaří na `GenerateResource` | Zůstanou zachovány staré vložené položky `Bitmap` | Převést všechny položky ikon na `ResXFileRef` |
| Ikony chybí v modulu runtime, žádná chyba sestavení | Zastaralé `customization.dll` ze sestavení před migrací | Vyčistit a přestavět; balíček pro opětovné publikování |
| Ikony fungují ve Windows, selhávají v Linux CI | Neshoda velkých a malých písmen mezi cestou `.resx` a názvem souboru PNG | Přesné zarovnání krytu |
| `InvalidCastException` na `GetObject()` | Kód se i nadále přetypovává na `Bitmap` | Číst `byte[]` a vytvářet `Bitmap` z `MemoryStream` |
| Zobrazena ikona Chyba/Výchozí | Zdrojový klíč neodpovídá názvu uzlu. | Použít plně kvalifikovaný název uzlu + příponu `.Small`/`.Large` |

## Co nedělat

- Nepokoušejte se znovu povolit `BinaryFormatter` – bude odebrána v rozhraní .NET 10 podle návrhu.
- Nevkládejte nové ikony jako `System.Drawing.Bitmap` do souborů `.resx`.
- Nevynechávejte `customization.dll` z publikované složky `bin/`.

## Reference

- [Migrace rozhraní Dynamo .NET 10 (PR #16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [Počáteční výzkum migrace ikon (PR #15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft: BinaryFormatter byl odebrán v .NET 10](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft: Vytváření zdrojových souborů](https://learn.microsoft.com/en-us/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Zdroje pro vývojáře aplikace Dynamo](https://developer.dynamobim.org/)
