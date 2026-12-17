# Перенос значков узлов для .NET 10

## Обзор

Dynamo 4.0 работает на платформе .NET 10. Если ваш пакет содержит значки узлов, может потребоваться обновить способ хранения этих значков. Пакеты, в которых до сих пор используется старый формат значков, могут не компилироваться, или значки могут не отображаться в библиотеке узлов.

В этом руководстве объясняется, что и почему было изменено, а также как обновить пакет.

## Почему значки больше не работают

Значки узлов в пакетах Dynamo хранятся в файле `*Images.resx`, компилируются в библиотеку `YourPackage.customization.dll` и загружаются программой Dynamo во время выполнения.

Исторически сложилось так, что во многих пакетах значки были встроены в виде объектов `System.Drawing.Bitmap` в файле `.resx`. Такой формат использует `BinaryFormatter` для сериализации. **Компонент `BinaryFormatter` был удален в .NET 10**, из-за чего произошли следующие изменения.

- **Время сборки:** возможен сбой `GenerateResource` при обработке старых записей `.resx`.
- **Время выполнения:** метод `ResourceManager.GetObject()` может выдавать исключение при попытке Dynamo загрузить значки.

Встроенные библиотеки Dynamo были переведены на новую версию ([\#16478](https://github.com/DynamoDS/Dynamo/pull/16478)) путем **полного отказа от `BinaryFormatter`**: значки теперь сохраняются в виде необработанных данных `byte[]` формата PNG через `ResXFileRef`, а не как сериализованные объекты `Bitmap`.

Готовой замены `BinaryFormatter` не существует. Поддерживаемый подход заключается в переводе ресурсов значков в новый формат.

## Кто должен принять меры

Перенос необходим, если ваш пакет:

- предназначен для Dynamo 4.0/.NET 10 **и**
- имеет `YourPackageImages.resx` (или аналогичный ресурс) с записями следующего вида.

```xml
<data name="MyNode.Large" type="System.Drawing.Bitmap, System.Drawing"
      mimetype="application/x-microsoft.net.object.bytearray.base64">
  <value>...long base64 string...</value>
</data>
```

Изменения **не** требуются для следующего:

- файлы локализации строк `.resx` (`Properties/Resources.resx`), которые никак не затронуты;
- пакеты без значков узлов;
- весь рабочий процесс `*.customization.dll` — изменяется только **формат содержимого** в `.resx`.

## Загрузка значков в Dynamo (без изменений)

Рабочий процесс загрузки аналогичен используемому ранее.

1. Библиотека узлов компилирует `YourPackage.dll`.
2. На этапе после сборки выполняется компиляция `YourPackageImages.resx` → `YourPackage.customization.dll`.
3. Обе библиотеки DLL размещаются в `package/bin/`.
4. Dynamo загружает значки с помощью `ResourceManager("{AssemblyName}Images", customizationAssembly)`.

Изменился **тип данных**, хранимых в сборке ресурсов: `byte[]` (байты PNG) вместо сериализованных данных `Bitmap`.

---

## Этапы переноса

### 1\. Извлечение значков в виде файлов PNG

Каждый встроенный значок из `.resx` необходимо сохранить в виде отдельного файла `.png`. Типовая компоновка выглядит так:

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

**Правила именования**

- Для каждого узла необходимы значки **Small** (мелкий) и **Large** (крупный).
- Для ключей ресурсов используется формат `{FullyQualifiedNodeName}.Small` и `{FullyQualifiedNodeName}.Large`.
- Название должно соответствовать полному имени типа, которое Dynamo использует для узла (например, `MyCompany.MyPackage.Nodes.MyNode`).
- Используйте **точный регистр** в именах файлов и путях к `.resx` — сборки для Linux чувствительны к регистру.

### 2\. Обновление файла `.resx`

Замените встроенные записи `Bitmap` на записи `ResXFileRef`, указывающие на ваши файлы PNG.

**Было (не работает в .NET 10):**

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

**Стало (совместимо с .NET 10):**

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

> **Совет.** В Visual Studio откройте `MyPackageImages.resx`, удалите старые встроенные изображения, а затем перетащите файлы PNG в редактор ресурсов. Visual Studio создаст записи `ResXFileRef` автоматически.

### 3\. Подтверждение назначения сборки (`.csproj`)

Этап сборки пользовательской библиотеки DLL не изменился. Убедитесь, что файл `.csproj` все еще содержит подобные данные:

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

Также обновите целевую платформу:

```xml
<TargetFramework>net10.0-windows</TargetFramework>
```

### 4\. Обновление особого кода загрузки значков (при наличии)

Большинство пакетов используют встроенную загрузку значков в Dynamo и не требуют изменений кода. Если пакет загружает значки напрямую из `ResourceManager`, обновите десериализацию.

**Было:**

```csharp
var rm = new ResourceManager("MyPackageImages", customizationAssembly);
var bitmap = (Bitmap)rm.GetObject("MyCompany.MyPackage.MyNode.Small");
```

**Стало:**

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

Для кодировки base64 (например, для веб-представления библиотеки):

```csharp
byte[] imageBytes = rm.GetObject(iconName) as byte[];
string base64 = Convert.ToBase64String(imageBytes);
```

Это соответствует внутреннему механизму загрузки значков в Dynamo согласно [\#16478](https://github.com/DynamoDS/Dynamo/pull/16478).

### 5\. Компиляция заново и проверка

1. Вновь скомпилируйте пакет в SDK .NET 10.
2. Убедитесь, что файл `MyPackage.customization.dll` создан в `bin/`.
3. Установите пакет в песочнице Dynamo 4.0.
4. Убедитесь, что в библиотеке отображаются значки для всех узлов.
5. Если вы поддерживаете кросс-платформенные сборки, убедитесь, что имена файлов PNG точно соответствуют путям к `.resx` (с учетом регистра).

---

## Полный минимальный пример

**Компоновка проекта:**

```
SamplePackage/
├── Images/
│   ├── SamplePackage.HelloWorld.Large.png
│   └── SamplePackage.HelloWorld.Small.png
├── SamplePackageImages.resx
├── SamplePackage.csproj
└── HelloWorld.cs
```

**`SamplePackageImages.resx` (фрагмент):**

```xml
<data name="SamplePackage.HelloWorld.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
<data name="SamplePackage.HelloWorld.Small" type="System.Resources.ResXFileRef, System.Windows.Forms">
  <value>Images\SamplePackage.HelloWorld.Small.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
</data>
```

**`SamplePackage.csproj` (фрагмент):**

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

**Компоновка опубликованного проекта:**

```
SamplePackage/
├── pkg.json
├── bin/
│   ├── SamplePackage.dll
│   └── SamplePackage.customization.dll
└── extra/   (optional)
```

---

## Устранение неполадок

| Признак | Возможная причина | Исправление |
|--------|--------------|-----|
| Сбой сборки на этапе `GenerateResource` | Сохранились старые встроенные записи `Bitmap`. | Преобразуйте все записи значков в формат `ResXFileRef`. |
| Отсутствие значков во время выполнения, нет ошибок сборки | Устаревшая библиотека `customization.dll` из сборки до переноса. | Выполните очистку и повторную компиляцию, а затем вновь опубликуйте пакет. |
| Отображение значков в Windows, но не в CI для Linux | Несоответствие регистра между путем `.resx` и именем файла PNG. | Сделайте регистр единообразным. |
| `InvalidCastException` в `GetObject()` | Код все еще приводит данные к формату `Bitmap`. | Выполняйте чтение `byte[]` и построение `Bitmap` из `MemoryStream`. |
| Отображение неверного значка или значка по умолчанию | Ключ ресурса не соответствует имени узла. | Используйте полное имя узла с суффиксом `.Small`/`.Large`. |

## Чего не следует делать

- Не пытайтесь повторно включить `BinaryFormatter` — в .NET 10 этот компонент намеренно удален.
- Не встраивайте новые значки в формате `System.Drawing.Bitmap` в файлы `.resx`.
- Не пропускайте `customization.dll` в публикуемой папке `bin/`.

## Ссылки

- [Переход Dynamo на .NET 10 (PR #16478)](https://github.com/DynamoDS/Dynamo/pull/16478)
- [Первоначальное рассмотрение переноса значков (PR #15933)](https://github.com/DynamoDS/Dynamo/pull/15933)
- [Microsoft: Удаление BinaryFormatter в .NET 10](https://learn.microsoft.com/ru-ru/dotnet/core/compatibility/serialization/10.0/binaryformatter-removed)
- [Microsoft: Создание файлов ресурсов](https://learn.microsoft.com/ru-ru/dotnet/framework/resources/creating-resource-files-for-desktop-apps)
- [Ресурсы для разработчиков по Dynamo](https://developer.dynamobim.org/)
