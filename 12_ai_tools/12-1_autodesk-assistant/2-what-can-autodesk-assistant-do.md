# Co nástroj Autodesk Assistant dokáže?

Nástroj Autodesk Assistant provádí mnoho operací a bude využívat uzly knihoven, bloky kódu obsahující jazyk DesignScript a uživatelské uzly jazyka Python. Nástroj Autodesk Assistant také umožňuje organizovat skripty aplikace Dynamo a přidávat k nim poznámky pomocí barevných oblastí a textu.

### Základní správa seznamů

Nástroj Autodesk Assistant je ideální pro automatizaci malých jednoduchých úkolů, které by se jinak opakovaly a byly zdlouhavé. V tomto příkladu vytvoří nástroj Autodesk Assistant dva seznamy bodů a poté je připojí k úsečkám s odsazením o velikosti dvou.
Přesný pokyn zní: *Chtěli bychom dvě sady bodů na vzájemně rovnoběžné přímce. Každá sada by měla mít deset bodů. Poté spojte body čarami a odsaďte tyto body o dva.*



### Ladění

Nástrj Autodesk Assistant dokáže ladit nebo vyřešit všechna upozornění nebo chyby, ke kterým může ve skriptu aplikace Dynamo docházet. V následujícím skriptu je patrné, že nesouhlasí typ vstupu očekávaný v uzlu **List.GetItemAtIndex**. 



V tomto případě byl k ladění skriptu a opravě vady se vstupem použit nástroj Autodesk Assistant. Přesný pokyn byl: *Opravte prosím upozornění na plátnech*



Nástroj Autodesk Assistant zjistil, že se jako vstup použil řetězec, když mělo být použito číslo nebo celé číslo, a vadu napravil.

### Geometrie

Nástroj Autodesk Assistant dokáže vytvořit složitou geometrii a bude se snažit co nejlépe odpovídat danému dotazu. Stručné pokyny jsou klíčem k dosažení požadovaných výsledků. V tomto příkladu je nástroj Autodesk Assistant požádán, aby vytvořil 10 koulí, jejichž průměr se pokaždé zvětší o 1 jednotku, počínaje průměrem 1. Koule mají být umístěny ve spirále, která směřuje nahoru. Přesný pokyn zní: *Chtěl bych 10 koulí, z nichž každá má průměr o 1 jednotku větší než zeměpisná šířka, počínaje jedničkou. Umístěte je do spirály, která stoupá nahoru.*

![](../../.gitbook/assets/AA_Geom_query.jpg)


Nástroj Autodesk Assistant se snaží tomuto požadavku nejlépe vyhovět, jak je vidět na geometrii zde vytvořené.
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


Nástroj Autodesk Assistant může generovat uzly, vlastní bloky kódu a uzly jazyka Python, ale pokud není zadán, bude se přiklánět k blokům kódu.

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

Na požádání může nástroj Autodesk Assistant přepsat skript tak, aby upřednostňoval použití konkrétní metody, pokud je to žádoucí.

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

Skript bude přepsán podle potřeby.

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

Výsledky se však mohou mírně lišit, zejména pokud některé proměnné nebyly uvedeny na prvním místě.

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

Jak již bylo zmíněno, nástroj Autodesk Assistant může v případě potřeby vytvořit také uzly jazyka Python.

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

Aplikace Autodesk Assistant skript znovu přepíše do požadovaného formátu, přičemž opět bude možné provést drobné změny ve výsledcích.

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### Manipulace s daty

 Nástroj Autodesk Assistant může pomocí uzlů aplikace Revit vyhledávat v dokumentu aplikace Revit připojeném k souboru aplikace Dynamo a extrahovat informace o aplikaci Revit model. V tomto konkrétním příkladu byl do programu načten vzorový projekt aplikace Revit a pomocí nástroje Autodesk Assistant se vytvoří dotazy týkající se modelu. 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

Pokyn zněl: *Zobrazte kombinované délky všech stěn v tomto modelu, které mají tloušťku menší než 200 mm*. Jak je vidět, nástroj Autodesk Assistant pomocí skriptu shromáždil požadované informace o modelu a poté je zobrazil v okně chatu služby Autodesk Assistant.

![](../../.gitbook/assets/AA_Data_Results.jpg)

Tento skript by pak také mohl být převzat a v případě potřeby použit na jiné modely.

![](../../.gitbook/assets/AA_Data_Script.jpg)

### Funkce vyhledávání

> 1. Nástroj Autodesk Assistant může pomocí webu vyhledat skripty, které již mohou existovat jinde, a znovu je vytvořit nebo zkopírovat na kreslicí plochu



### Reference ze skutečného světa

Protože má nástroj Autodesk Assistant přístup k internetu, může také vyhledávat reference ze skutečného světa a znovu vytvořit budovy nebo tvary, které již existují. V tomto příkladu byl nástroj Autodesk Assistant požádán, aby vytvořil tvar geometrie, který odpovídá ikonické budově Gherkin (známé také jako 30 St Marys Axe) v Londýně. 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

Pro zjednodušení bylo pokynem pouze vytvořit geometrický tvar, nikoli úplné prvky aplikace Revit.
Celý pokyn zněl: *Chtěl bych scénář, který rekonstruuje budovu gherkin, známou také jako 30 st mary axe, v Londýně. Skript zatím může vytvořit pouze geometrii, prvky aplikace Revit zatím nepotřebuji.*

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

Jak je vidět, geometrie zcela neodpovídá přesnému tvaru a vyžaduje několik dalších uzlů, aby bylo dosaženo správné orientace. 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

Jakmile však byla forma převrácena, trochu připomíná formu budovy Gherkin, a zejména vzhledem k tomu, že existují vstupy, které umožňují mikro úpravy, není těžké dospět k formě, která je rozpoznatelná jako Gherkin. 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)