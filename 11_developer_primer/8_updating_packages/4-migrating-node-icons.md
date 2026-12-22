# Migrazione delle icone dei nodi per .NET 10

## Panoramica

Dynamo 4.0 viene eseguito su .NET 10. Se il pacchetto include icone dei nodi, potrebbe essere necessario aggiornare la modalità di memorizzazione di tali icone. I pacchetti che utilizzano ancora il vecchio formato delle icone potrebbero non compilarsi correttamente oppure le icone potrebbero non comparire nella libreria dei nodi.

In questa guida è indicato cosa è cambiato, perché e come aggiornare il pacchetto.

## Perché le icone non funzionavano più

Le icone dei nodi nei pacchetti di Dynamo sono memorizzate in un file `*Images.resx`, compilate in un file `YourPackage.customization.dll` e caricate in fase di runtime da Dynamo.

Storicamente, molti pacchetti incorporavano icone come oggetti `System.Drawing.Bitmap` all'interno del file `.resx`. Questo formato si basa su `BinaryFormatter` per la serializzazione. **`BinaryFormatter` è stato rimosso in .NET 10**, pertanto:

- **Tempo di compilazione:** `GenerateResource` potrebbe non funzionare correttamente durante l'elaborazione di voci di `.resx` precedenti.
- **Runtime:** `ResourceManager.GetObject()` potrebbe generare un errore quando Dynamo tenta di caricare le icone.

Le librerie incorporate di Dynamo sono state migrate in [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) **evitando del tutto `BinaryFormatter`**; le icone sono ora memorizzate come dati `byte[]` PNG non elaborati tramite `ResXFileRef`, non come oggetti `Bitmap` serializzati.

Non esiste una sostituzione diretta di `BinaryFormatter`. L'approccio supportato consiste nell'eseguire la migrazione delle risorse delle icone al nuovo formato.

## Chi deve intervenire

È necessario eseguire la migrazione se il pacchetto:

- È destinato a Dynamo 4.0/.NET 10 **e**
- Contiene un file `YourPackageImages.resx` (o simile) con voci quali:

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

**Non** è necessario modificare:

- I file `.resx` di localizzazione delle stringhe (`Properties/Resources.resx`); questi non subiscono alcuna modifica.
- I pacchetti senza icone dei nodi.
- La pipeline `*.customization.dll` generale: cambia solo il **formato del contenuto** all'interno del file `.resx`.

## Modalità di caricamento delle icone in Dynamo (invariata)

La pipeline di caricamento è la stessa di prima:

1. La libreria di nodi compila `YourPackage.dll`.
2. Una fase di post-compilazione trasforma `YourPackageImages.resx` in `YourPackage.customization.dll`.
3. Entrambe i file DLL vengono inseriti in `package/bin/`.
4. In dynamo le icone vengono caricate tramite `ResourceManager("{AssemblyName}Images", customizationAssembly)`.

Ciò che è cambiato è il **tipo di dati** memorizzato nell'assieme delle risorse: `byte[]` (byte PNG) anziché un oggetto `Bitmap` serializzato.

---

## Passaggi della migrazione

### 1\. Estrazione di icone come file PNG

Per ogni icona incorporata nel file `.resx`, salvarla come file `.png` standalone. Un layout tipico:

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

**Regole di denominazione:**

- Ogni nodo richiede un'icona **Small** e **Large**.
- Le chiavi delle risorse utilizzano il formato `{FullyQualifiedNodeName}.Small` e `{FullyQualifiedNodeName}.Large`.
- Utilizzare il nome completo del tipo assegnato da Dynamo al nodo (ad esempio, `MyCompany.MyPackage.Nodes.MyNode`).
- Utilizzare **esattamente le maiuscole e le minuscole** nei nomi dei file e nei percorsi di `.resx`; le build di Linux fanno distinzione tra maiuscole e minuscole.

### 2\. Aggiornamento del file `.resx`

Sostituire le voci `Bitmap` incorporate con le voci `ResXFileRef` che puntano ai file PNG.

**Prima (non funziona in .NET 10):**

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

**Dopo (compatibile con .NET 10):**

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

> **Suggerimento** In Visual Studio, aprire `MyPackageImages.resx`, rimuovere le immagini incorporate precedenti, quindi trascinare i file PNG nell'editor delle risorse. VS genera automaticamente le voci `ResXFileRef`.

### 3\. Conferma dell'obiettivo di compilazione (`.csproj`)

Il passaggio di compilazione del file DLL di personalizzazione rimane invariato. Verificare che `.csproj` contenga ancora informazioni simili a queste:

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

Inoltre, aggiornare il framework dell'obiettivo:

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\. Aggiornamento del codice di caricamento delle icone personalizzate (se presente)

La maggior parte dei pacchetti si avvale della funzione incorporata di caricamento delle icone di Dynamo e non richiede alcuna modifica al codice. Se il pacchetto carica le icone direttamente da `ResourceManager`, aggiornare la deserializzazione.

**Prima:**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**Dopo:**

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

Per la codifica base64 (ad esempio, una vista della libreria basata sul Web):

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

Ciò corrisponde alla modalità di caricamento delle icone da parte di Dynamo, come indicato in [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478).

### 5\. Ricompilazione e verifica

1. Ricompilare il pacchetto nell'SDK per .NET 10.
2. Verificare che il file `MyPackage.customization.dll` sia stato generato in `bin/`.
3. Installare il pacchetto in Dynamo 4.0 Sandbox.
4. Verificare che nella libreria siano visibili le icone relative a tutti i nodi.
5. Se si supportano le compilazioni multipiattaforma, verificare che i nomi dei file PNG corrispondano esattamente ai percorsi di `.resx` (si fa distinzione tra maiuscole e minuscole).

---

## Esempio minimo completato

**Layout del progetto:**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx` (estratto):**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj` (estratto):**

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

**Layout del pacchetto pubblicato:**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## Risoluzione dei problemi

| Sintomo | Causa probabile | Correzione |
|--------|--------------|-----|
| La compilazione non riesce in `GenerateResource` | Le voci `Bitmap` incorporate precedenti rimangono | Convertire tutte le voci delle icone in `ResXFileRef` |
| Icone mancanti in fase di runtime, nessun errore di compilazione | File `customization.dll` obsoleto proveniente da una build precedente alla migrazione | Eseguire la pulizia e ricompilare; ripubblicare il pacchetto |
| Le icone funzionano su Windows, hanno esito negativo nella pratica CI di Linux | Mancata corrispondenza di maiuscole/minuscole tra il percorso del file `.resx` e il nome del file PNG | Riportare esattamente le maiuscole e le minuscole |
| `InvalidCastException` in `GetObject()` | Il codice continua a eseguire il cast in `Bitmap` | Leggere `byte[]` e costruire `Bitmap` da `MemoryStream` |
| Viene mostrata l'icona errata/di default | La chiave della risorsa non corrisponde al nome del nodo | Utilizzare il nome del nodo completo + il suffisso `.Small`/`.Large` |

## Operazioni da evitare

- Non tentare di riattivare `BinaryFormatter`: è stato rimosso in .NET 10 intenzionalmente.
- Non incorporare nuove icone come `System.Drawing.Bitmap` nei file `.resx`.
- Non omettere il file `customization.dll` dalla cartella `bin/` pubblicata.

## Riferimenti

- [Dynamo .NET 10 migration (PR #16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [Initial icon migration research (PR #15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft: BinaryFormatter removed in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft: Creare i file di risorse per le app .NET](https://learn.microsoft.com/it-it/dotnet/core/extensions/create-resource-files)
- [Dynamo developer resources](https://developer.dynamobim.org/)
