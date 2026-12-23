# Cosa può fare Autodesk Assistant?

Autodesk Assistant è in grado di eseguire numerose operazioni e utilizzerà nodi di libreria, blocchi di codice contenenti DesignScript e nodi Python personalizzati. Autodesk Assistant è inoltre in grado di organizzare e annotare gli script Dynamo utilizzando aree colorate e testo.

### Gestione di elenchi di base

Autodesk Assistant è perfetto per automatizzare piccole attività semplici che altrimenti risulterebbero ripetitive e noiose. In questo esempio, Autodesk Assistant crea due elenchi di punti e poi li collega con delle linee con un offset pari a due.
Il prompt esatto è: *Vorrei due insiemi di punti disposti su una linea parallela l'uno all'altro. Ciascun insieme dovrebbe contenere dieci punti. Quindi, unisci i punti con delle linee e sfalsa di due i punti che vengono uniti.*



### Debug

Autodesk Assistant è in grado di eseguire il debug o risolvere eventuali avvisi o errori che potrebbero verificarsi in uno script Dynamo. Nello script seguente si può notare che è presente una mancata corrispondenza nel tipo di input previsto nel nodo **List.GetItemAtIndex**. 



In questo caso, Autodesk Assistant è stato utilizzato per eseguire il debug dello script e risolvere il problema relativo all'input. Il prompt esatto era: *risolvi il problema dell'avviso nell'area di disegno*.



Autodesk Assistant ha rilevato che veniva utilizzata una stringa come input quando invece avrebbe dovuto essere utilizzato un numero o un numero intero e ha risolto il problema.

### Geometria

Autodesk Assistant è in grado di creare geometria complessa e cercherà di soddisfare al meglio una determinata query. Istruzioni concise sono fondamentali per ottenere i risultati desiderati. In questo esempio, ad Autodesk Assistant viene chiesto di creare 10 sfere il cui diametro aumenti di 1 unità ogni volta, partendo da un diametro pari a 1. Le sfere devono essere disposte a spirale, con andamento ascendente. Il prompt esatto recita: *Vorrei 10 sfere, ciascuna con un diametro maggiore di 1 unità rispetto alla latitudine, a partire da uno. Disponile in una spirale che sale verso l'alto.*

![](../../.gitbook/assets/AA_Geom_query.jpg)


Autodesk Assistant cerca di soddisfare al meglio questa richiesta, come si può vedere dalla geometria qui creata.
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


Autodesk Assistant è in grado di generare nodi, blocchi di codice personalizzati e nodi Python, ma, se non diversamente specificato, tenderà a generare blocchi di codice.

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

Se richiesto, Autodesk Assistant può riscrivere uno script in modo da dare la priorità all'utilizzo di un metodo specifico, se questo è ciò che si desidera.

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

Lo script verrà riscritto secondo le indicazioni fornite.

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

Tuttavia, i risultati potrebbero essere leggermente diversi, soprattutto se alcune variabili non fossero state fornite fin dall'inizio.

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

Come già detto, Autodesk Assistant può anche creare nodi Python, se lo si desidera.

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

Autodesk Assistant riscriverà nuovamente lo script nel formato richiesto, con la possibilità che si verifichino ancora una volta alcune lievi variazioni nei risultati.

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### Manipolazione dei dati

 Autodesk Assistant può utilizzare i nodi di Revit per effettuare ricerche nel documento di Revit allegato al file di Dynamo, al fine di estrarre informazioni relative al modello di Revit. In questo esempio specifico, è stato caricato nel programma un progetto di Revit di esempio e si utilizzerà Autodesk Assistant per eseguire query sul modello. 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

Il prompt qui era: *Calcola la somma delle lunghezze di tutti i muri di questo modello che hanno uno spessore inferiore a 200 mm*. Come si può notare, Autodesk Assistant ha utilizzato uno script per raccogliere le informazioni richieste sul modello e le ha poi visualizzate nell'apposita finestra di chat.

![](../../.gitbook/assets/AA_Data_Results.jpg)

Se lo si desidera, questo script potrebbe poi essere utilizzato e applicato anche ad altri modelli.

![](../../.gitbook/assets/AA_Data_Script.jpg)

### Funzioni di ricerca

> 1. Autodesk Assistant può utilizzare il Web per cercare script che potrebbero già esistere altrove e ricrearli o copiarli nell'area di disegno.



### Riferimenti reali

Poiché Autodesk Assistant dispone di una connessione ad Internet, può anche cercare riferimenti reali per ricreare edifici o forme già esistenti. In questo esempio, ad Autodesk Assistant è stato chiesto di creare una forma geometrica che riproduca l'iconico edificio Gherkin (noto anche come 30 St Marys Axe) di Londra. 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

Per semplicità, il prompt era semplicemente quello di creare una forma geometrica, non elementi di Revit completi.
Il prompt completo era: *Vorrei uno script che ricrei l'edificio Gherkin, noto anche come 30 St Mary Axe, a Londra. Per ora lo script può limitarsi a creare la geometria; non ho ancora bisogno di elementi di Revit.*

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

Come si può notare, la geometria non corrisponde esattamente alla forma desiderata e richiede l'aggiunta di alcuni nodi per ottenere l'orientamento corretto. 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

Una volta capovolta la forma, però, questa ricorda in qualche modo quella dell’edificio Gherkin e, soprattutto considerando che sono presenti parametri che consentono di effettuare micro-regolazioni, non è difficile ottenere una forma riconoscibile come quella del Gherkin. 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)