# Migracja ikon węzłów do platformy .NET 10

## Przegląd

Dodatek Dynamo 4.0 działa na platformie .NET 10. Jeśli pakiet zawiera ikony węzłów, może być konieczne zaktualizowanie sposobu przechowywania tych ikon. Kompilacja pakietów, które nadal używają starego formatu ikon, może się nie powieść. Ikony mogą też nie być wyświetlane w bibliotece węzłów.

W tym podręczniku wyjaśniono, co i dlaczego uległo zmianie, a także jak aktualizować pakiety.

## Dlaczego ikony nie działają

Ikony węzłów w pakietach dodatku Dynamo są przechowywane w pliku `*Images.resx`, kompilowane do biblioteki `YourPackage.customization.dll` i wczytywane w czasie wykonywania przez dodatek Dynamo.

Dawniej wiele pakietów zawierało osadzone ikony jako obiekty `System.Drawing.Bitmap` wewnątrz pliku `.resx`. Ten format wymaga do serializacji klasy `BinaryFormatter`. **Klasę `BinaryFormatter` usunięto w przypadku platformy .NET 10**, dlatego:

- **Podczas kompilacji** użycie metody `GenerateResource` może zakończyć się niepowodzeniem w trakcie przetwarzania starych wpisów pliku `.resx`.
- **Podczas działania** metoda `ResourceManager.GetObject()` może wygenerować wyjątek, gdy dodatek Dynamo spróbuje wczytać ikony.

Wbudowane biblioteki dodatku Dynamo zostały poddane migracji (pull request [16478](https://github.com/DynamoDS/Dynamo/pull/16478)), aby **całkowicie uniknąć używania klasy `BinaryFormatter`**. Ikony są teraz przechowywane jako dane nieprzetworzone PNG (`byte[]`) za pośrednictwem klasy `ResXFileRef`, a nie jako serializowane obiekty `Bitmap`.

Nie ma klasy zastępującej w prosty sposób klasę `BinaryFormatter`. Zalecane jest wykonanie migracji zasobów ikon do nowego formatu.

## Kto powinien zareagować

Migracja jest konieczna, gdy pakiet:

- używa dodatku Dynamo 4.0 / platformy .NET 10 **oraz**
- zawiera w pliku `YourPackageImages.resx` (lub podobnym) wpisy takie jak:

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

Kiedy **nie** trzeba wprowadzać zmian:

- Lokalizacja ciągów w plikach `.resx` (`Properties/Resources.resx`) nie uległa modyfikacji.
- Pakiety nie zawierają ikon węzłów.
- Ogólny proces organizacji produkcji dotyczący plików `*.customization.dll` wymaga uwagi tylko pod kątem **formatu zawartości** w plikach `.resx`.

## Jak dodatek Dynamo wczytuje ikony (bez zmian)

Proces wczytywania jest taki sam jak poprzednio:

1. Biblioteka węzłów kompiluje plik `YourPackage.dll`.
2. Krok po kompilacji kompiluje zależność `YourPackageImages.resx` → `YourPackage.customization.dll`.
3. Obie biblioteki DLL są umieszczane w folderze `package/bin/`.
4. Dodatek Dynamo wczytuje ikony za pomocą wywołania `ResourceManager("{AssemblyName}Images", customizationAssembly)`.

Zmianie ulega **typ danych** przechowywanych w zespole zasobów. Zamiast serializowanych obiektów `Bitmap` są to obiekty `byte[]` (bajty formatu PNG).

---

## Kroki migracji

### 1\. Wyodrębnianie ikon jako plików PNG

Zapisz każdą ikonę osadzoną w pliku `.resx` jako odrębny plik `.png`. Typowa struktura:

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

**Reguły nazewnictwa:**

- Każdy węzeł wymaga ikon **małej** i **dużej**.
- Klucze zasobów używają formatu `{FullyQualifiedNodeName}.Small` i `{FullyQualifiedNodeName}.Large`.
- Dopasuj w pełni kwalifikowaną nazwę, jakiej używa dodatek Dynamo dla węzła (np. `MyCompany.MyPackage.Nodes.MyNode`).
- Ważna jest **dokładna wielkość liter** w nazwach plików i ścieżkach w pliku `.resx`. W przypadku kompilacji dla systemu Linux jest rozróżniana wielkość liter.

### 2\. Aktualizowanie pliku `.resx`

Zastąp osadzone wpisy `Bitmap` wpisami `ResXFileRef` wskazującymi pliki PNG.

**Przed zmianami (nie działa na platformie .NET 10):**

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

**Po zmianach (zgodne z platformą .NET 10):**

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

> **Wskazówka:** w programie Visual Studio otwórz plik `MyPackageImages.resx`, usuń stare osadzone obrazy, a następnie przeciągnij pliki PNG do edytora zasobów. Program VS automatycznie generuje wpisy `ResXFileRef`.

### 3\. Potwierdzanie obiektu docelowego kompilacji (`.csproj`)

Krok kompilacji dostosowywania pliku DLL pozostaje niezmieniony. Upewnij się, że plik `.csproj` nadal zawiera fragment podobny do poniższego:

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

Zaktualizuj też platformę docelową:

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\. Aktualizacja niestandardowego kodu wczytywania ikon (jeśli istnieje)

Większość pakietów korzysta z wbudowanego mechanizmu wczytywania ikon dodatku Dynamo i nie wymaga zmian w kodzie. Jeśli pakiet wczytuje ikony bezpośrednio z modułu `ResourceManager`, zaktualizuj deserializację.

**Przed zmianami:**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**Po zmianach:**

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

W przypadku kodowania base64 (np. widok biblioteki internetowej):

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

Jest to zgodne z wewnętrznym sposobem wczytywania ikon przez dodatek Dynamo od pull request [16478](https://github.com/DynamoDS/Dynamo/pull/16478).

### 5\. Ponowne kompilowanie i weryfikacja

1. Ponownie skompiluj pakiet w pakiecie SDK platformy .NET 10.
2. Upewnij się, że plik `MyPackage.customization.dll` powstaje w folderze `bin/`.
3. Zainstaluj pakiet w piaskownicy dodatku Dynamo 4.0.
4. Sprawdź, czy ikony wszystkich węzłów są wyświetlane w bibliotece.
5. Jeśli są obsługiwane kompilacje wieloplatformowe, należy sprawdzić, czy nazwy plików PNG są dokładnie zgodne ze ścieżkami w pliku `.resx`, gdyż wielkość liter ma znaczenie.

---

## Kompletny przykład minimalny

**Układ projektu:**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**Plik `SamplePackageImages.resx` (fragment):**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**Plik `SamplePackage.csproj` (fragment):**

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

**Układ opublikowanego pakietu:**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## Rozwiązywanie problemów

| Symptom | Prawdopodobna przyczyna | Rozwiązanie |
|--------|--------------|-----|
| Kompilacja zakończona niepowodzeniem na etapie `GenerateResource` | Pozostawione stare osadzone wpisy `Bitmap` | Przekonwertuj wszystkie wpisy ikon na format `ResXFileRef`. |
| Brak ikon w czasie wykonywania, brak błędu kompilacji | Przestarzały plik `customization.dll` z kompilacji sprzed migracji | Wyczyść, ponownie skompiluj i ponownie opublikuj pakiet. |
| Ikony działające w systemie Windows, ale nie w systemie Linux CI | Niezgodność wielkości liter między ścieżką w pliku `.resx` a nazwą pliku PNG | Dokładnie dopasuj wielkość liter. |
| Wyjątek `InvalidCastException` przy wywołaniu `GetObject()` | Kod wciąż rzutowany na format `Bitmap` | Odczytaj dane `byte[]` i skonstruuj plik `Bitmap` z obiektu `MemoryStream`. |
| Wyświetlana nieprawidłowa/domyślna ikona | Klucz zasobu niezgodny z nazwą węzła | Użyj w pełni kwalifikowanej nazwy węzła oraz przyrostka `.Small`/`.Large`. |

## Czego nie robić

- Nie próbuj ponownie włączać klasy `BinaryFormatter`. Została ona celowo usunięta z platformy .NET 10.
- Nie osadzaj nowych ikon w formacie `System.Drawing.Bitmap` w plikach `.resx`.
- Nie pomijaj pliku `customization.dll` w opublikowanym folderze `bin/`.

## Materiały referencyjne

- [Migracja dodatku Dynamo do platformy .NET 10 (pull request 16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [Wstępne badanie migracji ikon (pull request 15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft: usunięcie klasy BinaryFormatter z platformy .NET 10](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft: tworzenie plików zasobów](https://learn.microsoft.com/en-us/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Zasoby dla programistów dodatku Dynamo](https://developer.dynamobim.org/)
