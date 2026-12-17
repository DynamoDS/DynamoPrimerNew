# Práce s jazykem Python3

### Úvod <a href="#introduction" id="introduction"></a>

U vydání [Dynamo 4.0](https://dynamobim.org/dynamo-core-4-0-release/) se tým Dynamo podělil o to, že Dynamo_PythonNet3 je nový modul Python pro Dynamo založený na CPython 3.11 a knihovně Python.NET v3. Tato změna je významným momentem v pokračujícím vývoji skriptování v jazyce Python v aplikaci Dynamo. Zavedení PythonNet3 představuje milník ve srovnání s předchozí implementací CPython3 (založenou na PythonNet 2.5). Zatímco to druhé může být frustrující kvůli nedostatečné flexibilitě v rámci ekosystému .NET, PythonNet3 tyto mezery účinně překlene.

Tato nová verze uspěla v obtížném úkolu skloubit dva světy: nabízí interoperabilitu srovnatelnou s IronPython a zároveň konečně odemyká přístup k modernímu ekosystému Python a jeho výkonným knihovnám založeným na C (NumPy, Pandas atd.).

Pro vývojáře, kteří stále spoléhají na IronPython 2.7, je čas na migraci. Kromě technických výhod PythonNet3 představuje pokračování v používání staré verze také reálná rizika:

* Technická zastaralost: Python 2.7 dosáhl konce životnosti a již není udržován.
* Zabezpečení: Přítomnost známých zranitelností (např. urllib2), které nebudou nikdy opraveny.
* Omezení: Naprostá nemožnost používat moderní balíčky PyPI.
* Budoucí nejistota: Stále nejistější kompatibilita s budoucími verzemi rozhraní .NET (9+).

Níže jsou uvedeny hlavní změny, výhody přijetí PythonNet3 a řešení běžných překážek migrace.

Další doporučenou četbou je tento [předchozí blog příspěvek](https://dynamobim.org/pythonnet3-a-new-dynamo-python-to-fix-everything/) od Trygve Wastvedta.

Následující migrace byla proto provedena následovně:

IronPython2 -> IronPython3 -> PythonNet3

![Rozdělení](../../.gitbook/assets/distribution.gif)

| **Funkce**   | **IronPython 2.7**             | **IronPython 3**       |       **Python.NET 2.5.x (alias CPython3)**  | **Python.NET 3.x**|
| -------------- | -------------------------------|----------------------- | --------------                               | ------------------ |
| Hlavní koncept | Implementace jazyka Python v rozhraní .NET (s DLR)|Implementace jazyka Python v rozhraní .NET (s DLR)| Brána do CPython | Brána do CPython  |
| Verze jazyka Python| Python 2.7 | Python 3.4 (v současnosti)  | Python 2.7, Python 3.5 - 3.9  | Python 3.7+ (moderní) |
| Podpora technologie .NET|  .NET Framework a .Net Core/.NET 6/7/8 Nejisté kompatibility s budoucími verzemi .NET | Rozhraní .NET Framework a .NET Core/.NET 5+ |Rozhraní .NET (hlavně)  | Rozhraní .NET Framework a .NET Core/.NET 5+  |
| Kompatibilita knihoven     |**Slabý**. Nekompatibilní s knihovnami jazyka Python, které používají rozšíření jazyka C|**Slabý**. Stejné základní omezení jako ve verzi 2.7.| **Skvěle**. Přístup k celému ekosystému CPython| **Skvěle**. Přístup k celému modernímu ekosystému PyPI (NumPy, Pandas atd.) 
| Výkon     | Dobré pro čistou interoperabilitu .NET |Dobré pro čistou interoperabilitu .NET   | Závisí na CPython. Mírná režie pro hovory. |Závisí na CPython. Mírné režijní náklady na hovory, ale vysoce optimalizované |
| Stav projektu Python     |**Zastaralé**. Již není aktivně udržováno. |**Aktivní**. Moderní a doporučovaná verze, pokud zvolíte IronPython |**Zastaralé**. Nahrazeno verzí 3.x. | **Aktivní**. Průmyslová norma pro interoperabilitu jazyků Python/.NET.|

### Připomínky k předchozí verzi CPython3
Předchozí modul CPython3 byl založen na PythonNet 2.5 a měl několik omezení a nevýhod, včetně:

1. **Nákladný převod kolekcí .NET:** Modul provedl automatický a implicitní převod kolekcí .NET na nativní seznamy jazyka Python. Tento přístup byl nákladný z hlediska výkonu kvůli hluboké kopii dat. Změny v seznamu jazyka Python se navíc neprojevily v původním objektu .NET.
2. **Obtížnost implementace rozhraní třídy .NET:** V CPython3 (PythonNet 2.5) bylo nemožné snadno používat rozhraní třídy .NET.
3. **Problémy s přetížením metody**
4. **Binární a unární aritmetické operátory** nezohledněné u metod operátorů jazyka C#
5. **Chyba iterace**: Chyba, která způsobila, že všechny instance tříd .NET byly považovány za iterovatelné, což bylo vyřešeno v novější verzi.
