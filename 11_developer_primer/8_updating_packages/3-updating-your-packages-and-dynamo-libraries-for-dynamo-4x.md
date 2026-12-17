# Обновление пакетов и библиотек Dynamo для Dynamo 4.x

### Введение <a href="#introduction" id="introduction"></a>

В этом разделе содержатся сведения о проблемах, которые могут возникнуть при переносе графиков, пакетов и библиотек в Dynamo 4.x. В версии Dynamo 4.0:

* существенно выросла производительность;
* повышена стабильность, исправлены ошибки;
* модернизирована база кода;
* удалены API, ранее отмеченные как устаревшие в версии 1.x;
* среда выполнения обновлена с .NET 8 до .NET 10;
* теперь обработчиком Python по умолчанию для всех новых узлов Python является PythonNet3.

Переход на .NET 10 гарантирует соответствие Dynamo технологическому плану Microsoft задолго до окончания поддержки .NET 8 в ноябре 2026 г.

При запуске Dynamo 4.0 появится запрос на обновление до версии .NET 10, если это обновление еще не было установлено. Для обеспечения полной совместимости авторы пакетов должны обновить свои проекты до целевой версии .NET 10.

Все новые узлы Python, создаваемые в Dynamo 4.0 или более поздней версии, по умолчанию используют PythonNet3. Не беспокойтесь об обратной совместимости. Тем, кто работает на предприятиях с несколькими версиями (например, Revit или Civil 3D 2025/2026), следует установить пакет PythonNet3 Engine в Dynamo 3.3–3.6 для обеспечения совместимости. Дополнительную информацию см. [здесь](https://dynamobim.org/dynamo-core-4-0-release/).

API и узлы, помеченные как устаревшие в версии 1.x, удалены из Dynamo 4.0. Ознакомиться с [полным списком изменений можно здесь](https://github.com/DynamoDS/Dynamo/wiki/API-Changes-in-Dynamo-4.0.0).

## Совместимость пакетов <a href="#package-compatibility" id="package-compatibility"></a>

### Использование пакетов Dynamo 2.x и 3.x в Dynamo 4.x 
Поскольку Dynamo 4.x теперь работает на базе среды выполнения .NET 10, то работа пакетов, созданных для Dynamo 2.x (*с использованием .NET 48*) и Dynamo 3.x (с использованием *.NET 8*), в Dynamo 4.x не гарантирована. При попытке скачать пакет в Dynamo 4.x, который был опубликован в версии Dynamo, предшествующей 4.0, отображается предупреждение о том, что пакет взят из более ранней версии Dynamo.

**Это не означает, что пакет не будет работать.** Это просто предупреждение о возможных проблемах с совместимостью. В целом, рекомендуется проверить наличие более поздней версии, специально предназначенной для Dynamo 4.x.

Кроме того, подобное предупреждение можно заметить в файлах журнала Dynamo во время загрузки пакета. Если все работает корректно, его можно игнорировать.

### Использование пакетов Dynamo 4.x в Dynamo 2.x 

Маловероятно, что пакет, созданный для Dynamo 4.x (_с использованием .NET 10_), будет работать в Dynamo 2.x. Кроме того, при попытке установить пакеты, созданные для Dynamo 4.x, в Dynamo 2.x также отображается следующее предупреждение.

![Предупреждение о совместимости пакета](../../.gitbook/assets/6-2-packages-new-version-compatibility-warning.png)

#### Использование пакетов Dynamo 4.x в Dynamo 3.x

Пакет, созданный для Dynamo 4.x (_с использованием .NET 10_), может работать в Dynamo 3.x при условии, что все API, используемые в пакете, есть в .NET 8. Но нет никакой гарантии, что он обязательно будет работать. Кроме того, при попытке установить пакеты, созданные для Dynamo 4.x, в Dynamo 3.x также отображается следующее предупреждение.

> Вы действительно хотите установить [имя и версия пакета]? Совместимость этой версии с вашей конфигурацией не проверялась. Она может как заработать ожидаемым образом, так и нет.

![Предупреждение о совместимости пакета](<../../.gitbook/assets/package-version-incompatibility-warning.jpg>)

### Пользовательские значки в . NET 10
Поскольку теперь Dynamo создается с использованием среды выполнения .NET 10.0, механизм работы Dynamo с пакетами значков теперь обновлен в соответствии с изменениями в среде выполнения .NET 10. Встроенные растровые значки в файле RESX больше не поддерживаются. Предпочтительным вариантом является встроенный формат Byte[].

**Предыдущий формат встроенных ресурсов**
```xml
  <assembly alias="System.Drawing" name="System.Drawing, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b03f5f7f11d50a3a" />
  <data name="DefaultIcon" type="System.Drawing.Bitmap, System.Drawing" mimetype="application/x-microsoft.net.object.bytearray.base64">
    <value>
        iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAABGdBTUEAALGPC/xhBQAAABl0RVh0U29m
        dHdhcmUAQWRvYmUgSW1hZ2VSZWFkeXHJZTwAAALySURBVFhH7ZTvS1NRGMfvXyD+A4LQy8DeGCj5Y7Ql
        rTcb2MyZ6Zxpxpx3bnkn6uwi/pizXGqm27w5qcS5u81+QHrRdIGRFk43RcNUEvSFiRcsQSJZzxlHsde7
        vhD2gS/3Puc8l+/3nMM9RIwYMc4NP8SZ8SAdiPbIKuWWW12JeOrsweb8pjhzDJ7WTXHGkUtOhSEED5oE
        0aCzC4VX7sMlsZGZkrctSV/3y8rug6kKZCVr3h4pewNhBRPiQTRuFQYwp9clYisuiVBKUupqevIXXiqx
        gVKznUsa0AooA8xFyt65DXiqcHv0fEu7bFySynlXdh1abSIKAGKROVdKDd7sD/FZnkU5bieQOehkx6IG
        zAzBq+KJGZl6uzvHEnbI646mRNKdxkI7nd8b2Oow9WxpmCE1bieUtvl+2cvQa1xGDwqAhFYMsk5fkxs/
        ZYiC6sfTv0vN/rl2jTXMFWh5m6JlspocDuTaAn+ujAZPjixqjgOgdxRiJ0vk69RZ9nKYJQ6NJU8FlQ2W
        HjtXYJi90/11/4YrRMFYB5oThNMBEG31/c1lnR8PXhgepaIaBUgZD+qLemZnumodExAyAcbeRJqF4HQA
        WPVFpX3h+/vconl0HMhMMs6l5Y28WifdTfs1bPnPdkfJYhY3NhX5WAiOA4B5HNp2upZhoWaHmvOrnz4r
        DlCeyv1yd9sa5SOlRp82zuTSmCk39Qt/Hj2nAjC3ndNcg7OkC3QAZp8b7PSw2uE/VA2MOXB7BJNL+xe/
        Rg8yf65XzZPDzWBasWK2q33jivQRvCPLT+r7+rwGas3xsPEC6gfzS4IGcBcrjFUstVfl1eehGgJFLiIw
        R4r8bqPlFeahOt1yk7OCA/NdUCEaFwQwp0H/XcVWsnUXzLl7gwMJcBR3QVy1V7taw2pb0A7gVmEAcx3o
        5GolW99pShnvoZ41cWC8BWJA1/G08IB5PIg3uE0f0E48cNeGKa9uAa88AbedLTgE2gma8hiS8HCMGDHO
        OwTxD3r4nexvPxELAAAAAElFTkSuQmCC
</value>
```

**Формат встроенных ресурсов .NET 10**

```xml
  <assembly alias="System.Windows.Forms" name="System.Windows.Forms, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089" />
  <data name="DefaultCustomNode.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
    <value>Resources\DefaultCustomNode.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
```
Это описано более подробно в разделе [Перенос значков узлов](<4-migrating-node-icons.md>).

Рекомендуется использовать многоцелевую сборку проекта как для .NET 8, так и для .NET 10, изменив файл CSPROJ.

```xml
<TargetFrameworks>net8.0;net10.0</TargetFrameworks>
```

Это обеспечит следующее:

* поддержку версий Dynamo в Revit, которые по-прежнему используют .NET 8;
* совместимость с однопользовательской версией Dynamo 4.x на платформе .NET 10.
