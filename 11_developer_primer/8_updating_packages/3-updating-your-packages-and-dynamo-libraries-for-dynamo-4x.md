# Aktualizace balíčků a knihoven aplikace Dynamo pro aplikaci Dynamo 4.x

### Úvod <a href="#introduction" id="introduction"></a>

Tato část obsahuje informace o problémech, se kterými se můžete setkat při migraci grafů, balíčků a knihoven do aplikace Dynamo 4.x. Aplikace Dynamo 4.0 přináší:

* Významná vylepšení výkonu
* Aktualizace zaměřené na stabilitu a opravy chyb
* Modernizaci základu kódu
* Odebrání rozhraní API, která byla ve verzi 1.x dříve označena jako zastaralá
* Významnou aktualizaci modulu runtime z erze .NET 8 na .NET 10
* Nastavení PythonNet 3 jako výchozího modulu jazyka Python pro všechny nové uzly jazyka Python

Migrace na rozhraní .NET 10 zajišťuje soulad aplikace Dynamo s technologickým harmonogramem společnosti Microsoft, a to s dostatečným předstihem před ukončením podpory rozhraní .NET 8 v listopadu 2026.

Při spuštění aplikace Dynamo 4.0 budete vyzváni k aktualizaci na rozhraní .NET 10, pokud jste tak ještě neučinili. Autoři balíčků musí aktualizovat své projekty tak, aby cílily na .NET 10, aby byla zajištěna plná kompatibilita.

Všechny nové uzly jazyka Python vytvořené v aplikaci Dynamo 4.0+ jsou ve výchozím nastavení založeny na modulu PythonNet3. Nemusíte se obávat zpětné kompatibility: pokud pracujete v prostředí s více verzemi (například Revit nebo Civil 3D 2025/2026), nainstalujte balíček PythonNet3 Engine v aplikaci Dynamo 3.3–3.6, čímž zajistíte zachování kompatibility. Další informace najdete [zde](https://dynamobim.org/dynamo-core-4-0-release/).

Rozhraní API a uzly, které byly ve verzi 1.x označeny jako zastaralé, byly v aplikaci Dynamo 4.0 odebrány. [Úplný seznam změn naleznete zde](https://github.com/DynamoDS/Dynamo/wiki/API-Changes-in-Dynamo-4.0.0).

## Kompatibilita balíčku <a href="#package-compatibility" id="package-compatibility"></a>

### Používání balíčků aplikace Dynamo 2.x a 3.x v aplikaci Dynamo 4.x 
Protože aplikace Dynamo 4.x nyní využívá modul runtime rozhraní .NET 10, není u balíčků, které byly vytvořeny pro aplikaci Dynamo 2.x (*pomocí rozhraní .NET 48*) a Dynamo 3.x (*pomocí rozhraní .NET 8*) , zaručeno, že budou fungovat v aplikaci Dynamo 4.x. Při pokusu o stažení balíčku v aplikaci Dynamo 4.x, který byl publikován z verze aplikace Dynamo nižší než 4.0, se zobrazí upozornění, že balíček pochází ze starší verze aplikace.

**To neznamená, že balíček nebude fungovat.** Jedná se pouze o upozornění, že může dojít k problémům s kompatibilitou, a obecně je vhodné zkontrolovat, zda existuje novější verze, která byla vytvořena speciálně pro aplikaci Dynamo 4.x.

Tento typ upozornění můžete také zaznamenat v souborech protokolu aplikace Dynamo při načítání balíčku. Pokud vše funguje správně, můžete ho ignorovat.

### Používání balíčků aplikace Dynamo 4.x v aplikaci Dynamo 2.x 

Je velmi nepravděpodobné, že balíček vytvořený pro aplikaci Dynamo 4.x (_pomocí rozhraní .Net 10_) bude fungovat v aplikaci Dynamo 2.x. Pokud se v aplikaci Dynamo 2.x pokusíte nainstalovat balíčky vytvořené pro aplikaci Dynamo 4.x, zobrazí se níže uvedené upozornění.

![Upozornění na kompatibilitu balíčku](../../.gitbook/assets/6-2-packages-new-version-compatibility-warning.png)

#### Používání balíčků aplikace Dynamo 4.x v aplikaci Dynamo 3.x

Balíček vytvořený pro aplikaci Dynamo 4.x (_pomocí rozhraní .Net 10_) může fungovat v aplikaci Dynamo 3.x, pokud všechna rozhraní API použitá v balíčku existují v rozhraní .NET 8. Funkčnost však není zaručena. Pokud se v aplikaci Dynamo 3.x pokusíte nainstalovat balíčky vytvořené pro aplikaci Dynamo 4.x, zobrazí se níže uvedené upozornění:

> Opravdu chcete nainstalovat [název a verze balíčku]? Kompatibilita této verze s vaším nastavením nebyla ověřena. Může, ale nemusí fungovat podle očekávání.

![Upozornění na kompatibilitu balíčku](<../../.gitbook/assets/package-version-incompatibility-warning.jpg>)

### Vlastní ikony v aplikaci . NET10
Protože je nyní aplikace Dynamo vytvořena pomocí rozhraní . NET10.0 Runtime, mechanismus aplikace Dynamo pro balíčky ikon byl nyní aktualizován kvůli změnám v aplikaci . NET10 Runtime. Vložené ikony bitmap v souboru RESX již nejsou podporovány. Upřednostňovanou možností je vložený Byte[]

**Předchozí vložený formát zdroje**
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

**Formát vestavěného prostředku .NET 10**

```xml
  <assembly alias="System.Windows.Forms" name="System.Windows.Forms, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089" />
  <data name="DefaultCustomNode.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
    <value>Resources\DefaultCustomNode.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
```
Podrobněji je to popsáno v části [Migrace ikon uzlů](<4-migrating-node-icons.md>)

Doporučeným postupem je upravit soubor .csproj tak, aby projekt cílil současně na rozhraní .NET 8 i .NET 10.

```xml
<TargetFrameworks>net8.0;net10.0</TargetFrameworks>
```

Tento přístup zajistí:

* Podporu verzí aplikace Dynamo hostovaných aplikací Revit, které nadále využívají rozhraní .NET 8.
* Kompatibilitu se samostatnou aplikací Dynamo 4.x využívající rozhraní .NET 10.
