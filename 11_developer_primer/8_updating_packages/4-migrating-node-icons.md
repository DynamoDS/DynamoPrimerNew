# Migración de iconos de nodos de .NET 10

## Descripción general

Dynamo 4.0 se ejecuta en .NET 10. Si el paquete incluye iconos de nodos, es posible que deba actualizar el modo en que se almacenan esos iconos. Es posible que los paquetes que sigan utilizando el formato de icono anterior no se puedan compilar o que los iconos no aparezcan en la biblioteca de nodos.

En esta guía, se explica qué ha cambiado, por qué y cómo se actualiza el paquete.

## ¿Por qué han dejado de ser compatibles los iconos?

Los iconos de nodos de los paquetes de Dynamo se almacenan en un archivo `*Images.resx`, se compilan en un archivo `YourPackage.customization.dll` y se cargan en tiempo de ejecución mediante Dynamo.

Históricamente, muchos paquetes insertaban iconos como objetos `System.Drawing.Bitmap` dentro del archivo `.resx`. Ese formato utiliza `BinaryFormatter` para la serialización. **`BinaryFormatter` se ha eliminado de .NET 10**, por lo que debe tener en cuenta lo siguiente:

- **Tiempo de compilación:** `GenerateResource` puede fallar al procesar entradas de `.resx` anteriores.
- **Tiempo de ejecución:** `ResourceManager.GetObject()` puede producirse cuando Dynamo intenta cargar iconos.

Las bibliotecas integradas de Dynamo se migraron en [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478) al **evitar por completo el uso de `BinaryFormatter`**; los iconos se almacenan ahora como datos `byte[]` PNG sin procesar a través de `ResXFileRef` y no como objetos `Bitmap` serializados.

No hay ningún reemplazo de `BinaryFormatter` directo. El procedimiento recomendado consiste en migrar los recursos de iconos al nuevo formato.

## ¿Quién debe actuar?

Debe realizar una migración si el paquete:

- Está destinado a Dynamo 4.0/.NET 10, **y**
- Tiene un componente `YourPackageImages.resx` (o similar) con entradas como el que se muestra a continuación:

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

**No** es necesario cambiar lo siguiente:

- Los archivos `.resx` de localización de cadenas (`Properties/Resources.resx`), ya que no se ven afectados.
- Los paquetes sin iconos de nodos.
- El sistema de producción general de `*.customization.dll`; solo cambia el **formato de contenido** dentro del `.resx`.

## ¿Cómo carga Dynamo los iconos? (sin cambios)

El sistema de producción de carga es el mismo que antes, como se indica a continuación:

1. La biblioteca de nodos crea `YourPackage.dll`.
2. Un paso posterior a la creación compila `YourPackageImages.resx` → `YourPackage.customization.dll`.
3. Ambos archivos DLL se colocan en `package/bin/`.
4. Dynamo carga iconos a través de `ResourceManager("{AssemblyName}Images", customizationAssembly)`.

Lo que ha cambiado es el **tipo de datos** almacenado en el conjunto de recursos: `byte[]` (bytes PNG) en lugar de un `Bitmap` serializado.

---

## Pasos de migración

### 1\. Extraer iconos como archivos PNG

Por cada icono incrustado en el archivo `.resx`, guárdelo como un archivo `.png` independiente. Un diseño típico:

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

**Reglas de nomenclatura:**

- Cada nodo necesita un icono **pequeño** y **grande**.
- Las claves de recursos utilizan el formato `{FullyQualifiedNodeName}.Small` y `{FullyQualifiedNodeName}.Large`.
- Coincide con el nombre de tipo completo que Dynamo utiliza para el nodo (por ejemplo, `MyCompany.MyPackage.Nodes.MyNode`).
- Use **mayúsculas y minúsculas exactas** en nombres de archivos y rutas de `.resx`; las compilaciones de Linux distinguen entre mayúsculas y minúsculas.

### 2\. Actualizar el archivo `.resx`

Reemplace las entradas de `Bitmap` incrustadas por entradas `ResXFileRef` que señalen a los archivos PNG.

**Antes (incompatible con .NET 10):**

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

**Después (compatible con .NET 10):**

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

> **Consejo:** En Visual Studio, abra `MyPackageImages.resx`, elimine las imágenes incrustadas anteriores y, a continuación, arrastre los archivos PNG al editor de recursos. VS genera automáticamente las entradas de `ResXFileRef`.

### 3\. Confirmar el objetivo de compilación (`.csproj`)

El paso de compilación del archivo DLL de personalización permanece igual. Asegúrese de que el archivo `.csproj` siga conteniendo algo como lo siguiente:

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

También debe actualizar la estructura de destino:

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\. Actualizar el código de carga de iconos personalizado (si existe)

La mayoría de los paquetes dependen de la carga de iconos integrados de Dynamo y no necesitan cambios en el código. Si el paquete carga iconos directamente desde un `ResourceManager`, actualice la deserialización.

**Antes:**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**Después:**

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

Para la codificación en base64 (por ejemplo, una vista de biblioteca basada en la web):

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

Esto coincide con la forma en que Dynamo carga los iconos internamente a partir de [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478).

### 5\. Volver a generar y verificar

1. Vuelva a compilar el paquete en el SDK de .NET 10.
2. Confirme que `MyPackage.customization.dll` se crea en `bin/`.
3. Instale el paquete en Dynamo 4.0 Sandbox.
4. Compruebe que los iconos aparecen en la biblioteca para todos los nodos.
5. Si se admiten compilaciones multiplataforma, compruebe que los nombres de los archivos PNG coincidan exactamente con las rutas de `.resx` (se distingue entre mayúsculas y minúsculas).

---

## Ejemplo mínimo completo

**Diseño del proyecto:**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx` (extracto):**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj` (extracto):**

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

**Diseño del paquete publicado:**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## Solución de problemas

| Síntoma | Causa probable | Solución |
|--------|--------------|-----|
| Se produce un error de compilación en `GenerateResource`. | Se conservan las antiguas entradas de `Bitmap` incrustadas. | Convierta todas las entradas de icono en `ResXFileRef`. |
| Faltan iconos en el tiempo de ejecución; no hay errores de compilación. | Archivos `customization.dll` obsoletos de la compilación previa a la migración. | Limpie y vuelva a compilar el paquete; a continuación, publíquelo de nuevo. |
| Los iconos funcionan en Windows, pero fallan en la CI de Linux. | Discrepancia de mayúsculas y minúsculas entre la ruta de `.resx` y el nombre de archivo PNG. | Ajuste correctamente las mayúsculas y minúsculas. |
| `InvalidCastException` en `GetObject()`. | El código aún se convierte a `Bitmap`. | Lea `byte[]` y cree `Bitmap` desde `MemoryStream`. |
| Se muestra un icono incorrecto/por defecto. | La clave de recurso no coincide con el nombre del nodo. | Use el nombre de nodo completo más el sufijo `.Small`/`.Large`. |

## Prácticas no recomendadas

- No intente volver a activar `BinaryFormatter`, ya que se ha eliminado en .NET 10 por motivos de diseño.
- No incruste iconos nuevos como `System.Drawing.Bitmap` en archivos `.resx`.
- No omita el archivo `customization.dll` de la carpeta `bin/` publicada.

## Referencias

- [Migración de .NET 10 en Dynamo (PR n.º 16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [Estudio inicial sobre la migración de iconos (PR n.º 15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft: BinaryFormatter eliminado de .NET 10](https://learn.microsoft.com/en-us/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft: creación de archivos de recursos](https://learn.microsoft.com/en-us/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Recursos para desarrolladores de Dynamo](https://developer.dynamobim.org/)
