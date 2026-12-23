# Jakie możliwości oferuje narzędzie Autodesk Assistant?

Narzędzie Autodesk Assistant obsługuje wiele operacji. Używa węzłów z biblioteki, bloków kodu DesignScript i niestandardowych węzłów Python. Narzędzie Autodesk Assistant umożliwia również porządkowanie i opisywanie skryptów Dynamo za pomocą kolorowych regionów i tekstu.

### Podstawowe zarządzanie listami

Narzędzie Autodesk Assistant doskonale nadaje się do automatyzacji małych, prostych zadań, które bez niego byłyby powtarzalne i żmudne. W tym przykładzie narzędzie Autodesk Assistant tworzy dwie listy punktów, a następnie łączy je liniami z odsunięciem o dwa.
Dokładne polecenie brzmi: *Chcę uzyskać dwa zestawy punktów w linii równoległe do siebie. Każdy zestaw powinien mieć dziesięć punktów. Następnie połącz punkty liniami, łącząc co drugi.*



### Usuwanie błędów

Narzędzie Autodesk Assistant może debugować lub usuwać wszystkie ostrzeżenia czy błędy, które występują w skrypcie Dynamo. W poniższym skrypcie widać, że występuje niezgodność typu danych wejściowych oczekiwanego w węźle **List.GetItemAtIndex**. 



W tym przypadku użyto dodatku Autodesk Assistant do debugowania skryptu i rozwiązania problemu z danymi wejściowymi. Dokładne polecenie brzmiało: *Napraw ostrzeżenie w obszarze rysunku*



Narzędzie Autodesk Assistant wykryło, że jako dane wejściowe był używany ciąg, podczas gdy należało użyć liczby lub liczby całkowitej, i rozwiązał problem.

### Geometria

Narzędzie Autodesk Assistant może tworzyć złożone geometrie i stara się jak najlepiej dopasować je do danego zapytania. Zwięzłe instrukcje są kluczem do uzyskania pożądanych rezultatów. W tym przykładzie narzędzie Autodesk Assistant jest proszone o utworzenie 10 kul, których średnica wzrasta za każdym razem o jedną jednostkę, począwszy od średnicy 1. Kule mają zostać umieszczone na spirali wznoszącej się w górę. Dokładne polecenie brzmi: *Chcę uzyskać 10 kul o średnicy o 1 jednostkę większą niż poprzednia, zaczynając od średnicy równej jeden. Umieść je na spirali wznoszącej się w górę.*

![](../../.gitbook/assets/AA_Geom_query.jpg)


Narzędzia Autodesk Assistant dokłada starań, aby spełnić to żądanie, co widać na przykładzie utworzonej tutaj geometrii.
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


Narzędzie Autodesk Assistant może generować węzły, niestandardowe bloki kodu i węzły Python, ale jeśli nie zostanie to określone, zmierza w kierunku bloków kodu.

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

Na żądanie narzędzie Autodesk Assistant może przepisać skrypt, aby nadać priorytet określonej metodzie, jeśli jest to konieczne.

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

Skrypt zostanie napisany ponownie zgodnie z potrzebami.

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

Wyniki mogą się jednak nieco różnić, zwłaszcza jeśli pewne zmienne nie zostały nigdy podane.

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

Jak wspomniano, narzędzie Autodesk Assistant może również tworzyć węzły Python, jeśli jest to pożądane.

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

Narzędzie Autodesk Assistant przepisze skrypt w żądanym formacie, potencjalnie również wprowadzając drobne zmiany w wynikach.

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### Operowanie danymi

 Narzędzie Autodesk Assistant może używać węzłów programu Revit do przeszukiwania dokumentu tego programu dołączonego do pliku dodatku Dynamo w celu wyodrębnienia informacji o modelu programu Revit. W tym przykładzie do programu został wczytany przykładowy projekt programu Revit, a narzędzia Autodesk Assistant użyto do wykonania zapytań dotyczących modelu. 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

Polecenie brzmiało: *Pobierz sumę długości wszystkich ścian w tym modelu, które mają mniej niż 200 mm grubości*. Jak widać, narzędzie Autodesk Assistant użyło skryptu w celu zebrania żądanych informacji o modelu, a następnie wyświetliło je w swoim oknie czatu.

![](../../.gitbook/assets/AA_Data_Results.jpg)

W razie potrzeby można również pobrać ten skrypt i zastosować go do innych modeli.

![](../../.gitbook/assets/AA_Data_Script.jpg)

### Funkcje wyszukiwania

> 1. Narzędzie Autodesk Assistant może za pośrednictwem Internetu wyszukiwać skrypty, które mogą już istnieć w innym miejscu, i odtwarzać je lub kopiować do obszaru rysunku.



### Rzeczywiste odniesienia

Ponieważ narzędzie Autodesk Assistant ma dostęp do Internetu, może również wyszukiwać rzeczywiste odniesienia w celu odtworzenia istniejących budynków lub form. W tym przykładzie poproszono narzędzie Autodesk Assistant o utworzenie formy geometrii pasującej do kultowego Ogórka (znanego również jako 30 St Mary Axe) w Londynie. 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

Dla uproszczenia polecenie dotyczyło utworzenia formy geometrycznej, a nie pełnych elementów programu Revit.
Pełne polecenie brzmiało: *Chcę uzyskać scenariusz, który odtwarza budynek Ogórek, znany również jako 30 St Mary Axe, w Londynie. Skrypt może na razie tylko tworzyć geometrię. Nie potrzebuję jeszcze elementów programu Revit.*

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

Jak widać, geometria nie do końca odpowiada dokładnej formie i wymaga kilku dodatkowych węzłów, aby osiągnąć prawidłową orientację. 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

Po odwróceniu formy przypomina ona nieco formę Ogórka. Biorąc pod uwagę, że istnieją dane wejściowe, które pozwalają na sterowanie w skali mikro, nie jest trudno uzyskać formę rozpoznawalną jako Ogórek. 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)