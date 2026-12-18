# Aktualizowanie pakietów i bibliotek dodatku Dynamo dla dodatku Dynamo 3.x i platformy NET8

### Wprowadzenie <a href="#introduction" id="introduction"></a>

Ta sekcja zawiera informacje na temat problemów, które mogą wystąpić podczas migrowania wykresów, pakietów i bibliotek do dodatku Dynamo 3.x.

Dodatek Dynamo 3.0 jest wersją główną i niektóre interfejsy API zostały w nim zmienione lub usunięte. Największą zmianą, która może mieć konsekwencje dla programisty lub użytkownika dodatku Dynamo 3.x, jest przejście na platformę .NET8.

Dotnet/.NET to środowisko wykonawcze obsługujące język C#, w którym jest napisany dodatek Dynamo. Zaktualizowaliśmy środowisko wykonawcze do najnowszej wersji wraz z resztą ekosystemu firmy Autodesk.

Więcej informacji można znaleźć w [tym wpisie w blogu](https://dynamobim.org/dynamo-on-net-8/).
***

### Zgodność pakietów <a href="#package-compatibility" id="package-compatibility"></a>

#### Korzystanie z pakietów dodatku Dynamo 2.x w dodatku Dynamo 3.x 
Ponieważ dodatek Dynamo 3.x działa teraz w środowisku wykonawczym .NET8, nie ma gwarancji, że pakiety utworzone dla dodatku Dynamo 2.x (*przy użyciu platformy .NET48*) będą działać w dodatku Dynamo 3.x. W przypadku próby pobrania w dodatku Dynamo 3.x pakietu opublikowanego w wersji Dynamo starszej niż 3.0 zostanie wyświetlone ostrzeżenie, że pakiet pochodzi ze starszej wersji dodatku Dynamo. 

**To nie oznacza, że pakiet nie będzie działał**. Jest to po prostu ostrzeżenie, że mogą wystąpić problemy ze zgodnością, i że ogólnie warto sprawdzić, czy nie istnieje nowsza wersja, która została opracowana specjalnie dla dodatku Dynamo 3.x.

Ten typ ostrzeżenia może też pojawiać się w plikach dziennika dodatku Dynamo podczas wczytywania pakietu. Jeśli wszystko działa poprawnie, można zignorować to ostrzeżenie.

#### Korzystanie z pakietów dodatku Dynamo 3.x w dodatku Dynamo 2.x 

Jest bardzo mało prawdopodobne, że pakiet utworzony dla dodatku Dynamo 3.x (*przy użyciu platformy .Net8*) będzie działał w dodatku Dynamo 2.x. Ponadto w przypadku pobierania w starszej wersji dodatku Dynamo pakietów przeznaczonych dla nowszych wersji również są wyświetlane ostrzeżenia.

#### Zgodność platformy .NET między wersjami pomocniczymi

Zgodność między wersjami pomocniczymi dodatku Dynamo nie jest gwarantowana nawet wtedy, gdy interfejs API pakietu nie uległa zmianie. W szczególności zależy ona od tego, czy podstawowa wersja platformy .NET jest taka sama:

> 1. Ta sama wersja platformy .NET w wielu wersjach: jeśli pakiet opracowano dla dodatku Dynamo 3.(N+1) i ta wersja używa tego samego środowiska uruchomieniowego .NET co wersja Dynamo 3.N, pakiet prawdopodobnie będzie również działał poprawnie w wersji 3.N — o ile nie używa żadnych interfejsów API, które zmieniono lub dodano między tymi wersjami.
>2. Różne wersje platformy .NET w różnych wersjach: jeśli w przypadku dodatku Dynamo 3.(N+1) nastąpiło przejście do nowej głównej wersji platformy .NET (np. zmiana wersji .NET 8 na .NET 10), podczas gdy dodatek w wersji 3.N nadal używa starszej platformy, pakiet utworzony dla dodatku w wersji 3.(N+1) nie może być bezpiecznie używany w wersji 3.N. Niezgodność środowiska uruchomieniowego może skutkować błędami lub nieprzewidywalnym zachowaniem (przez brak interfejsów API, niezgodność plików binarnych itp.).

