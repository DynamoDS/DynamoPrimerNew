# Funktionen von Autodesk Assistant

Autodesk Assistant kann zahlreiche Operationen ausführen und verwendet Bibliotheksblöcke, Codeblöcke mit DesignScript und benutzerdefinierte Python-Blöcke. Mit Autodesk Assistant können Sie außerdem Dynamo-Skripte mithilfe von farbigen Bereichen und Text organisieren und mit Anmerkungen versehen.

### Grundlegende Listenverwaltung

Autodesk Assistant eignet sich perfekt für die Automatisierung kleiner, einfacher Aufgaben, die ansonsten repetitiv und mühsam wären. In diesem Beispiel erstellt Autodesk Assistant zwei Listen mit Punkten und verbindet sie dann über Linien mit einem Versatz von zwei.
Der genaue Prompt lautet: *Ich möchte zwei Punktsätze in einer Linie parallel zueinander haben. Die Sätze sollen jeweils zehn Punkte haben. Verbinde dann die Punkte mit Linien, und versetze die verbundenen Punkte um zwei.*



### Fehlerbehebung

Autodesk Assistant kann Warnungen oder Fehler beheben oder auflösen, die möglicherweise in einem Dynamo-Skript auftreten. Im folgenden Skript ist zu sehen, dass der erwartete Eingabetyp in einem **List.GetItemAtIndex**-Block nicht übereinstimmt. 



In diesem Fall wurde Autodesk Assistant verwendet, um das Skript zu debuggen und den Eingabefehler zu korrigieren. Der genaue Prompt lautete: *Behebe die Warnung im Ansichtsbereich*



Autodesk Assistant erkannte, dass eine Zeichenfolge als Eingabe verwendet wurde, obwohl eine Zahl oder Ganzzahl hätte verwendet werden sollen, und korrigierte das Problem.

### Geometrie

Autodesk Assistant kann komplexe Geometrie erstellen und versucht, eine Aufgabe bestmöglich zu erfüllen. Präzise Anweisungen sind der Schlüssel, um die gewünschten Ergebnisse zu erhalten. In diesem Beispiel wird Autodesk Assistant aufgefordert, zehn Kugeln zu erstellen, deren Durchmesser jedes Mal um 1 Einheit erhöht wird, beginnend mit einem Durchmesser von 1. Die Kugeln sollen in einer Spirale platziert werden, die sich nach oben windet. Der genaue Prompt lautet: *Ich möchte zehn Kugeln, deren Durchmesser schrittweise um 1 ansteigt, beginnend bei 1. Platziere sie in einer Spirale, die nach oben steigt.*

![](../../.gitbook/assets/AA_Geom_query.jpg)


Autodesk Assistant versucht, dieser Anforderung bestmöglich zu entsprechen, wie anhand der hier erstellten Geometrie zu erkennen ist.
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


Autodesk Assistant kann Blöcke, benutzerdefinierte Codeblöcke und Python-Blöcke generieren, tendiert jedoch, wenn nicht anders angegeben, zu Codeblöcken.

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

Falls gewünscht, kann Autodesk Assistant ein Skript umschreiben, um die Priorität auf eine bestimmte Methode zu setzen.

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

Das Skript wird wie gewünscht neu geschrieben.

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

Die Ergebnisse können jedoch geringfügig abweichen, insbesondere wenn bestimmte Variablen gar nicht erst angegeben wurden.

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

Wie bereits erwähnt kann Autodesk Assistant bei Bedarf auch Python-Blöcke erstellen.

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

Autodesk Assistant schreibt das Skript im angeforderten Format noch einmal neu, wobei wieder einige geringfügige Änderungen an den Ergebnissen möglich sind.

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### Datenbearbeitung

 Autodesk Assistant kann Revit-Blöcke verwenden, um das Revit-Dokument zu durchsuchen, das an die Dynamo-Datei angehängt wurde, und so Informationen zum Revit-Modell extrahieren. In diesem Beispiel wurde ein Revit-Beispielprojekt in das Programm geladen, und Autodesk Assistant wird verwendet, um Abfragen zum Modell durchzuführen. 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

Der Prompt hier lautete: *Ermittle die Gesamtlänge aller Wände in diesem Modell, die weniger als 200 mm stark sind*. Wie Sie sehen, verwendete Autodesk Assistant ein Skript zur Erfassung der angeforderten Modellinformationen und gab diese anschließend im Chat-Fenster von Autodesk Assistant aus.

![](../../.gitbook/assets/AA_Data_Results.jpg)

Dieses Skript kann bei Bedarf auch auf andere Modelle angewendet werden.

![](../../.gitbook/assets/AA_Data_Script.jpg)

### Suchfunktionen

> 1. Autodesk Assistant kann im Internet nach Skripten suchen, die möglicherweise bereits an anderer Stelle vorhanden sind, und diese reproduzieren oder in den Ansichtsbereich kopieren.



### Referenzen aus der realen Welt

Da Autodesk Assistant auf das Internet zugreifen kann, kann er auch nach realen Referenzen suchen, um bereits vorhandene Gebäude oder Formen nachzubilden. In diesem Beispiel wurde Autodesk Assistant gebeten, eine Geometrieform zu erstellen, die dem ikonischen Wolkenkratzer "The Gherkin" (auch bekannt als 30 St Mary Axe) in London entspricht. 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

Der Einfachheit halber bestand der Prompt darin, nur eine geometrische Form zu erstellen, keine vollständigen Revit-Elemente.
Der ganze Prompt lautete: *Ich möchte ein Skript, das das Londoner Bauwerk "The Gherkin", auch bekannt als 30 St Mary Axe, nachbildet. Das Skript kann vorerst nur Geometrie erstellen, ich benötige noch keine Revit-Elemente.*

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

Wie man sehen kann, entspricht die Geometrie nicht ganz der exakten Form. Für die richtige Ausrichtung sind einige zusätzliche Blöcke erforderlich. 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

Nachdem die Form jedoch auf den Kopf gestellt wurde, ähnelt sie dem Gherkin-Gebäude schon etwas. Dank der Eingabemöglichkeiten für Feinanpassungen ist es nicht schwer, eine Form zu erzielen, die klar als "The Gherkin" erkennbar ist. 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)