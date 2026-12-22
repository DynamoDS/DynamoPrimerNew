# Utilizzo di Python3

### Introduzione: <a href="#introduction" id="introduction"></a>

Con la [release Dynamo 4.0](https://dynamobim.org/dynamo-core-4-0-release/), il team di Dynamo ha annunciato che Dynamo_PythonNet3 è il nuovo motore Python per Dynamo, basato su CPython 3.11 e sulla libreria Python.NET v3. Questo cambiamento rappresenta una tappa importante nell'evoluzione continua dello scripting Python in Dynamo. L'introduzione di PythonNet3 rappresenta una pietra miliare rispetto alla precedente implementazione di CPython3 (basata su PythonNet 2.5). Mentre quest'ultima poteva risultare frustrante a causa della sua scarsa flessibilità all'interno dell'ecosistema .NET, PythonNet3 colma efficacemente queste lacune.

Questo nuovo motore riesce nell'arduo compito di conciliare due realtà: offre un'interoperabilità paragonabile a quella di IronPython, consentendo al contempo finalmente l'accesso al moderno ecosistema Python e alle sue potenti librerie basate su C (NumPy, Pandas, ecc.).

Per gli sviluppatori che utilizzano ancora IronPython 2.7, è giunto il momento di effettuare la migrazione. Al di là dei vantaggi tecnici offerti da PythonNet3, continuare ad utilizzare il vecchio motore comporta rischi concreti:

* Obsolescenza tecnica: Python 2.7 ha raggiunto la fine del ciclo di vita e non viene più aggiornato.
* Sicurezza: la presenza di vulnerabilità note (ad esempio, urllib2) che non verranno mai corrette.
* Limiti: totale impossibilità di utilizzare i pacchetti moderni di PyPI.
* Incertezza futura: compatibilità sempre più incerta con le future versioni di .NET (9 e successive).

Di seguito sono riportate le principali modifiche, i vantaggi derivanti dall'adozione di PythonNet3 e le soluzioni agli ostacoli più comuni legati alla migrazione.

Un'ulteriore lettura consigliata è questo [precedente post sul blog](https://dynamobim.org/pythonnet3-a-new-dynamo-python-to-fix-everything/) di Trygve Wastvedt.

La migrazione è stata quindi effettuata nel modo seguente:

IronPython2 -> IronPython3 -> PythonNet3

![Distribuzione](../../.gitbook/assets/distribution.gif)

| **Funzionalità**   | **IronPython 2.7**             | **IronPython 3**       |       **Python.NET 2.5.x (alias CPython3)**  | **Python.NET 3.x**|
| -------------- | -------------------------------|----------------------- | --------------                               | ------------------ |
| Concetto principale | Implementazione di Python in .NET (con DLR)|Implementazione di Python in .NET (con DLR)| Gateway per CPython | Gateway per CPython  |
| Versione di Python| Python 2.7 | Python 3.4 (attualmente)  | Python 2.7, Python 3.5 - 3.9  | Python 3.7 e versioni successive (versione moderna) |
| Supporto .NET|  .NET Framework e .Net Core/.NET 6/7/8 Compatibilità incerta con le future versioni di .NET | .NET Framework e .NET Core/.NET 5 e versioni successive |.NET Framework (principalmente)  | .NET Framework e .NET Core/.NET 5 e versioni successive  |
| Compatibilità delle librerie     |**Debole**. Incompatibile con le librerie Python che utilizzano estensioni C|**Debole**. Stessa limitazione fondamentale della versione 2.7.| **Eccellente**. Accesso all'intero ecosistema CPython.| **Eccellente**. Accesso all'intero ecosistema PyPI moderno (NumPy, Pandas, ecc.) 
| Prestazioni     | Buone per l'interoperabilità .NET pura |Buone per l'interoperabilità .NET pura   | Dipendono da CPython. Leggero sovraccarico per le chiamate. |Dipendono da CPython. Leggero sovraccarico per le chiamate, ma altamente ottimizzate |
| Stato del progetto Python     |**Obsoleto**. Non è più oggetto di manutenzione attiva. |**Attivo**. Versione moderna e consigliata se si sceglie IronPython |**Obsoleto**. Sostituito dalla versione 3.x. | **Attivo**. Lo standard di settore per l'interoperabilità Python/.NET.|

### Osservazioni sul motore CPython3 precedente
Il motore CPython3 precedente era basato su PythonNet 2.5 e presentava diversi svantaggi e limitazioni, tra cui:

1. **Conversione costosa delle raccolte .NET:** il motore ha eseguito una conversione automatica e implicita delle raccolte .NET in elenchi di Python nativi. Questo approccio si è rivelato costoso in termini di prestazioni a causa di una copia profonda dei dati. Inoltre, le modifiche apportate all'elenco Python non sono state riportate nell'oggetto .NET originale.
2. **Difficoltà di implementazione delle interfacce delle classi .NET:** in CPython3 (PythonNet 2.5), era impossibile utilizzare facilmente le interfacce delle classi .NET.
3. **Problemi legati al sovraccarico dei metodi**
4. **Operatori aritmetici binari e unari** non considerati nei metodi degli operatori in C#
5. **Bug di iterazione**: un bug faceva sì che tutte le istanze delle classi .NET fossero considerate iterabili; il problema è stato risolto nella versione più recente.
