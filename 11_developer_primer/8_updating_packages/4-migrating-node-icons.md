# Migration des icônes de nœud pour .NET 10

## Vue d’ensemble

Dynamo 4.0 s’exécute sur .NET 10. Si votre package contient des icônes de nœud, vous devrez peut-être modifier la façon dont elles sont stockées. La génération des packages qui utilisent encore l’ancien format d’icône peut échouer, ou leurs icônes risquent de ne pas apparaître dans la bibliothèque de nœuds.

Ce guide explique ce qui a changé, pourquoi, et comment mettre à jour votre package.

## Pourquoi les icônes ne fonctionnent plus

Les icônes de nœud des packages Dynamo sont stockées dans un fichier `*Images.resx`, compilées dans un fichier `YourPackage.customization.dll` et chargées par Dynamo au moment de l’exécution.

Par le passé, de nombreux packages incorporaient les icônes sous forme d’objets `System.Drawing.Bitmap` dans le fichier `.resx`. Ce format repose sur `BinaryFormatter` pour la sérialisation. **`BinaryFormatter` a été supprimé de .NET 10**, d’où les conséquences suivantes :

- **À la génération :** `GenerateResource` peut échouer lors du traitement d’anciennes entrées `.resx`.
- **À l’exécution :** `ResourceManager.GetObject()` peut lever une exception lorsque Dynamo tente de charger les icônes.

Les bibliothèques intégrées de Dynamo ont été migrées dans la demande de tirage [n° 16478](https://github.com/DynamoDS/Dynamo/pull/16478) de manière à **éviter totalement `BinaryFormatter`** : les icônes sont désormais stockées sous forme de données PNG brutes `byte[]` via `ResXFileRef`, et non sous forme d’objets `Bitmap` sérialisés.

Il n’existe pas de solution de remplacement directe pour `BinaryFormatter`. L’approche prise en charge consiste à migrer vos ressources d’icônes vers le nouveau format.

## Qui est concerné

Vous devez effectuer la migration si votre package :

- cible Dynamo 4.0/.NET 10 **et**
- contient un fichier `YourPackageImages.resx` (ou similaire) comportant des entrées du type :

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

Il n’est **pas** nécessaire de modifier :

- les fichiers `.resx` de localisation des chaînes (`Properties/Resources.resx`), qui ne sont pas concernés ;
- les packages sans icônes de nœud ;
- le pipeline `*.customization.dll` dans son ensemble : seul le **format du contenu** du fichier `.resx` change.

## Chargement des icônes par Dynamo (inchangé)

Le pipeline de chargement est le même qu’auparavant :

1. Votre bibliothèque de nœuds génère `YourPackage.dll`.
2. Une étape postérieure à la génération compile `YourPackageImages.resx` en `YourPackage.customization.dll`.
3. Les deux fichiers DLL sont placés dans `package/bin/`.
4. Dynamo charge les icônes via `ResourceManager("{AssemblyName}Images", customizationAssembly)`.

Ce qui change, c’est le **type de données** stocké dans l’assemblage de ressources : `byte[]` (octets PNG) au lieu d’objets `Bitmap` sérialisés.

---

## Étapes de migration

### 1\. Extraire les icônes sous forme de fichiers PNG

Chaque icône incorporée dans votre fichier `.resx` doit être enregistrée dans un fichier `.png` distinct. Arborescence type :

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

**Règles de nommage :**

- Chaque nœud nécessite une petite icône (**Small**) et une grande icône (**Large**).
- Les clés de ressource sont au format `{FullyQualifiedNodeName}.Small` ou `{FullyQualifiedNodeName}.Large`.
- Reprenez le nom de type complet que Dynamo utilise pour le nœud (p. ex. `MyCompany.MyPackage.Nodes.MyNode`).
- Respectez **exactement la casse** dans les noms de fichiers et les chemins `.resx` : les builds Linux sont sensibles à la casse.

### 2\. Mettre à jour le fichier `.resx`

À la place des entrées `Bitmap` incorporées, utilisez des entrées `ResXFileRef` qui pointent vers vos fichiers PNG.

**Avant (ne fonctionne pas avec .NET 10) :**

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

**Après (compatible avec .NET 10) :**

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

> **Conseil :** dans Visual Studio, ouvrez `MyPackageImages.resx`, supprimez les anciennes images incorporées, puis faites glisser les fichiers PNG dans l’éditeur de ressources. Visual Studio génère automatiquement les entrées `ResXFileRef`.

### 3\. Vérifier la cible de génération (`.csproj`)

L’étape de génération de la DLL de personnalisation est inchangée. Vérifiez que votre fichier `.csproj` contient toujours un bloc semblable à celui-ci :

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

Mettez également à jour votre framework cible :

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\. Mettre à jour le code personnalisé de chargement des icônes (le cas échéant)

La plupart des packages s’appuient sur le chargement d’icônes intégré à Dynamo et ne nécessitent aucune modification du code. Si votre package charge des icônes directement à partir d’un `ResourceManager`, mettez à jour la désérialisation.

**Avant :**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**Après :**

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

Pour l’encodage en Base64 (p. ex. pour une vue Web de la bibliothèque) :

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

C’est ainsi que Dynamo charge les icônes en interne depuis la demande de tirage [n° 16478](https://github.com/DynamoDS/Dynamo/pull/16478).

### 5\. Générer à nouveau et vérifier

1. Générez à nouveau le package avec le SDK .NET 10.
2. Vérifiez que `MyPackage.customization.dll` est bien généré dans `bin/`.
3. Installez le package dans Dynamo Sandbox 4.0.
4. Vérifiez que les icônes de tous les nœuds apparaissent dans la bibliothèque.
5. Si vous prenez en charge les builds multiplateformes, vérifiez que les noms des fichiers PNG correspondent exactement aux chemins `.resx` (casse comprise).

---

## Exemple minimal complet

**Arborescence du projet :**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx` (extrait) :**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj` (extrait) :**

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

**Arborescence du package publié :**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## Dépannage

| Symptôme | Cause probable | Solution |
|--------|--------------|-----|
| Échec de la génération lors de l’exécution de `GenerateResource` | Il reste d’anciennes entrées `Bitmap` incorporées | Convertir toutes les entrées d’icône en `ResXFileRef` |
| Icônes absentes au moment de l’exécution, sans erreur de génération | `customization.dll` obsolète, issu d’un build antérieur à la migration | Nettoyer et générer à nouveau, puis republier le package |
| Les icônes fonctionnent sous Windows, mais pas en intégration continue sous Linux | Différence de casse entre le chemin `.resx` et le nom du fichier PNG | Utiliser exactement la même casse |
| `InvalidCastException` lors de l’appel de `GetObject()` | Le code effectue encore une conversion de type vers `Bitmap` | Lire `byte[]` et construire `Bitmap` à partir de `MemoryStream` |
| Icône incorrecte ou icône par défaut affichée | La clé de ressource ne correspond pas au nom du nœud | Utiliser le nom complet du nœud, suivi du suffixe `.Small` ou `.Large` |

## Ce qu’il ne faut pas faire

- N’essayez pas de réactiver `BinaryFormatter` : sa suppression dans .NET 10 est volontaire.
- N’incorporez pas de nouvelles icônes sous forme de `System.Drawing.Bitmap` dans les fichiers `.resx`.
- N’oubliez pas d’inclure `customization.dll` dans le dossier `bin/` publié.

## Références

- [Migration de Dynamo vers .NET 10 (demande de tirage n° 16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [Recherche initiale sur la migration des icônes (demande de tirage n° 15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft : BinaryFormatter supprimé de .NET 10](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft : création de fichiers de ressources](https://learn.microsoft.com/en-us/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Ressources pour les développeurs Dynamo](https://developer.dynamobim.org/)
