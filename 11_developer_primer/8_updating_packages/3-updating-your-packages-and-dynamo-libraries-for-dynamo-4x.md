# Aggiornamento di pacchetti e librerie di Dynamo per Dynamo 4.x

### Introduzione: <a href="#introduction" id="introduction"></a>

Questa sezione contiene informazioni sui problemi che potrebbero verificarsi durante la migrazione di grafici, pacchetti e librerie a Dynamo 4.x. Dynamo 4.0 introduce:

* Notevoli miglioramenti delle prestazioni
* Aggiornamenti di stabilità e correzione di bug
* Modernizzazione del codebase
* Rimozione delle API precedentemente contrassegnate come obsolete nella versione 1.x
* Un importante aggiornamento di runtime da .NET 8 a .NET 10
* PythonNet 3 è ora il motore Python di default per tutti i nuovi nodi Python

Il processo di migrazione a .NET 10 garantisce che Dynamo rimanga in linea con la roadmap tecnologica di Microsoft, ben prima della fine del supporto per .NET 8 nel novembre 2026.

Quando si avvia Dynamo 4.0, verrà richiesto di eseguire l'aggiornamento a .NET 10, se tale operazione non è già stata effettuata. Gli autori dei pacchetti devono aggiornare i progetti in modo che utilizzino .NET 10 per garantire la completa compatibilità.

Tutti i nuovi nodi Python creati in Dynamo 4.0 e versioni successive iniziano con PythonNet3. Non occorre preoccuparsi della compatibilità con le versioni precedenti: per chi lavora con più versioni (ad esempio Revit o Civil 3D 2025/2026), è sufficiente installare il pacchetto PythonNet3 Engine in Dynamo 3.3-3.6 per mantenere la compatibilità. Ulteriori informazioni sono disponibili [qui](https://dynamobim.org/dynamo-core-4-0-release/).

L'API e i nodi contrassegnati come obsoleti nella versione 1.x sono stati rimossi in Dynamo 4.0. È possibile fare riferimento all'[elenco completo delle modifiche qui](https://github.com/DynamoDS/Dynamo/wiki/API-Changes-in-Dynamo-4.0.0).

## Compatibilità dei pacchetti <a href="#package-compatibility" id="package-compatibility"></a>

### Utilizzo dei pacchetti di Dynamo 2.x e 3.x in Dynamo 4.x 
Poiché Dynamo 4.x viene ora eseguito nel runtime di .NET 10, non è garantito che i pacchetti creati per Dynamo 2.x (*utilizzando .NET 4.8*) e Dynamo 3.x (*utilizzando .NET 8*) funzionino in Dynamo 4.x. Quando si tenta di scaricare un pacchetto in Dynamo 4.x pubblicato da una versione di Dynamo precedente alla 4.0, viene visualizzato un avviso che indica che il pacchetto proviene da una versione meno recente di Dynamo.

**Ciò non significa che il pacchetto non funzionerà**. È semplicemente un avviso che segnala problemi di compatibilità. In generale, è consigliabile verificare se è stata creata una versione più recente specificamente per Dynamo 4.x.

È inoltre possibile che questo tipo di avviso venga visualizzato nei file di registro di Dynamo al caricamento del pacchetto. Se tutto funziona correttamente, è possibile ignorarlo.

### Utilizzo dei pacchetti di Dynamo 4.x in Dynamo 2.x 

È molto improbabile che un pacchetto creato per Dynamo 4.x (_utilizzando .NET 10_) funzioni su Dynamo 2.x. L'avviso riportato di seguito verrà visualizzato anche quando si tenta di installare i pacchetti creati per Dynamo 4.x in Dynamo 2.x.

![Avviso di compatibilità dei pacchetti](../../.gitbook/assets/6-2-packages-new-version-compatibility-warning.png)

#### Utilizzo dei pacchetti di Dynamo 4.x in Dynamo 3.x

Il pacchetto creato per Dynamo 4.x (_utilizzando .NET 10_) potrebbe funzionare in Dynamo 3.x, purché tutte le API utilizzate nel pacchetto siano presenti in .NET 8. Tuttavia, non vi è alcuna garanzia che funzionerà. L'avviso riportato di seguito verrà visualizzato anche quando si tenta di installare i pacchetti creati per Dynamo 4.x in Dynamo 3.x:

> Installare [nome e versione del pacchetto]? La compatibilità di questa versione non è stata verificata. Potrebbe funzionare o meno come previsto.

![Avviso di compatibilità dei pacchetti](<../../.gitbook/assets/package-version-incompatibility-warning.jpg>)

### Icone personalizzate in .NET10
Poiché Dynamo è ora sviluppato con il runtime .NET 10.0, il meccanismo di Dynamo relativo ai pacchetti di icone è stato aggiornato a seguito delle modifiche apportate al runtime .NET 10. Le icone bitmap incorporate in un file .resx non sono più supportate. L'opzione consigliata è l'incorporamento tramite Byte[].

**Formato precedente delle risorse incorporate**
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

**Formato delle risorse incorporate in .NET 10**

```xml
  <assembly alias="System.Windows.Forms" name="System.Windows.Forms, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089" />
  <data name="DefaultCustomNode.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
    <value>Resources\DefaultCustomNode.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
```
Questa procedura è descritta in modo più dettagliato in [Migrazione delle icone dei nodi per Dynamo 4.x](<4-migrating-node-icons.md>).

Le pratiche ottimali consistono nel configurare il progetto per supportare sia .NET 8 che .NET 10 modificando il file .csproj.

```xml
<TargetFrameworks>net8.0;net10.0</TargetFrameworks>
```

Ciò garantisce:

* Supporto per le versioni di Dynamo ospitate da Revit ancora in .NET 8
* Compatibilità con la versione standalone di Dynamo 4.x in .NET 10
