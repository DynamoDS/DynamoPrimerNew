# Korzystanie z języka Python3

### Wprowadzenie <a href="#introduction" id="introduction"></a>

Wraz z wydaniem dodatku [Dynamo 4.0](https://dynamobim.org/dynamo-core-4-0-release/) jego zespół poinformował, że wprowadzono nowy aparat Dynamo_PythonNet3 do obsługi języka Python w dodatku. Jest on oparty na języku CPython 3.11 i bibliotece Python.NET 3. Ta zmiana stanowi ważny moment w trwającej ewolucji obsługi skryptów Python w dodatku Dynamo. Wprowadzenie aparatu PythonNet3 jest kamieniem milowym względem poprzedniej implementacji języka CPython3 (opartej na aparacie PythonNet 2.5). Drugie z opisywanych rozwiązań bywało frustrujące ze względu na brak elastyczności w ekosystemie .NET. Aparat PythonNet3 skutecznie wypełnia te luki.

Nowy aparat z powodzeniem spełnia trudne zadanie pogodzenia dwóch światów: oferuje zgodność operacyjną porównywalną z platformą IronPython, a jednocześnie zapewnia dostęp do nowoczesnego ekosystemu języka Python i jego potężnych bibliotek opartych na języku C (NumPy, Pandas itp.).

Dla programistów, którzy nadal polegają na aparacie IronPython 2.7, nadszedł czas na migrację. Poza technicznymi zaletami aparatu PythonNet3 dalsze korzystanie ze starego aparatu stwarza realne zagrożenia:

* Przestarzałe rozwiązania techniczne: język Python 2.7 osiągnął koniec cyklu życia i nie jest już utrzymywany.
* Zabezpieczenia: istnieją znane luki w zabezpieczeniach (np. urllib2), które nigdy nie zostaną usunięte.
* Ograniczenia: w ogóle nie można używać nowoczesnych pakietów PyPI.
* Niepewna przyszłość: coraz mniej pewne jest zachowanie zgodności z przyszłymi wersjami platformy .NET (9 i wyższymi).

Poniżej przedstawiono główne zmiany, korzyści płynące z wdrożenia aparatu PythonNet3 oraz sposoby pokonania typowych przeszkód związanych z migracją.

Dalszą zalecaną lekturą jest [poprzedni wpis na blogu](https://dynamobim.org/pythonnet3-a-new-dynamo-python-to-fix-everything/) autorstwa Trygve Wastvedta.

W związku z powyższym przeprowadzono następującą migrację:

IronPython2 -> IronPython3 -> PythonNet3

![Rozpowszechnianie](../../.gitbook/assets/distribution.gif)

| **Funkcje**   | **IronPython 2.7**             | **IronPython 3**       |       **Python.NET 2.5.x (alias CPython3)**  | **Python.NET 3.x**|
| -------------- | -------------------------------|----------------------- | --------------                               | ------------------ |
| Główna koncepcja | Implementacja języka Python na platformie .NET (ze środowiskiem DLR)|Implementacja języka Python na platformie .NET (ze środowiskiem DLR)| Brama do języka CPython | Brama do języka CPython  |
| Wersja języka Python| Python 2.7 | Python 3.4 (obecnie)  | Python 2.7, Python 3.5–3.9  | Python 3.7 i nowsze wersje (nowoczesny) |
| Obsługa platformy .NET|  .NET Framework i .Net Core/.NET 6/7/8 — niepewna zgodność z przyszłymi wersjami platformy .NET | .NET Framework i .NET Core/.NET 5 oraz nowsze wersje |.NET Framework (głównie)  | .NET Framework i .NET Core/.NET 5 oraz nowsze wersje  |
| Zgodność bibliotek     |**Niska**. Brak zgodności z bibliotekami języka Python korzystającymi z rozszerzeń C.|**Niska**. Występuje to samo podstawowe ograniczenie co w wersji 2.7.| **Doskonała**. Jest dostępny cały ekosystem CPython.| **Doskonała**. Jest dostępny cały nowoczesny ekosystem PyPI (NumPy, Pandas itp.) 
| Wydajność     | Dobra w przypadku samej zgodności operacyjnej z platformą .NET |Dobra w przypadku samej zgodności operacyjnej z platformą .NET   | Zależy od języka CPython. Występuje niewielki narzut na wywołania. |Zależy od języka CPython. Występuje niewielki narzut na wywołania, ale jest wysoce zoptymalizowany. |
| Stan projektu Python     |**Wycofany**. Nie jest już aktywnie utrzymywany. |**Aktywny**. To jest nowoczesna i zalecana wersja w przypadku wybrania biblioteki IronPython. |**Wycofany**. Został zastąpiony przez wersję 3.x. | **Aktywny**. Jest to standard branżowy w przypadku zgodności operacyjnej z językiem Python i platformą .NET.|

### Uwagi dotyczące poprzedniego aparatu języka CPython3
Poprzedni aparat języka CPython3 był oparty na aparacie PythonNet 2.5\. Miał kilka ograniczeń i wad, takich jak:

1. **Kosztowna konwersja kolekcji .NET:** aparat wykonywał automatyczną i niejawną konwersję kolekcji .NET do natywnych list języka Python. Znacznie obniżało to wydajność ze względu na konieczność rzeczywistego kopiowania danych. Ponadto zmiany na liście języka Python nie były odzwierciedlane w oryginalnym obiekcie .NET.
2. **Trudność implementacji interfejsów klas .NET:** W języku CPython3 (PythonNet 2.5) nie jest możliwe łatwe używanie interfejsów klas .NET.
3. **Problemy z przeciążaniem metod**
4. **Binarne i jednoargumentowe operatory arytmetyczne:** nie są one brane pod uwagę w przypadku metod operatorów języka C#.
5. **Błąd iteracji**: ten błąd powoduje, że wszystkie wystąpienia klas .NET są traktowane jako Iterable (możliwe do iteracji). Usunięto go w nowszej wersji.
