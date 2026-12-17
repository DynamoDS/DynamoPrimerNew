# Utilisation de Python3

### Introduction <a href="#introduction" id="introduction"></a>

À l’occasion de la [sortie de Dynamo 4.0](https://dynamobim.org/dynamo-core-4-0-release/), l’équipe Dynamo a annoncé que Dynamo_PythonNet3 est le nouveau moteur Python de Dynamo, basé sur CPython 3.11 et sur la bibliothèque Python.NET v3. Ce changement constitue un moment clé de l’évolution continue des scripts Python dans Dynamo. L’introduction de PythonNet3 constitue une avancée majeure par rapport à l’implémentation précédente, CPython3 (basée sur PythonNet 2.5). Si cette dernière pouvait être frustrante par son manque de flexibilité au sein de l’écosystème .NET, PythonNet3 comble efficacement ces lacunes.

Ce nouveau moteur réussit le pari difficile de concilier deux mondes : il offre une interopérabilité comparable à celle d’IronPython, tout en ouvrant enfin l’accès à l’écosystème Python moderne et à ses puissantes bibliothèques basées sur C (NumPy, Pandas, etc.).

Pour les développeurs qui utilisent encore IronPython 2.7, il est temps de migrer. Au-delà des avantages techniques de PythonNet3, continuer à utiliser l’ancien moteur présente de réels risques :

* Obsolescence technique : Python 2.7 est arrivé en fin de vie et n’est plus maintenu.
* Sécurité : présence de vulnérabilités connues (p. ex. dans urllib2) qui ne seront jamais corrigées.
* Limites : impossibilité totale d’utiliser les packages PyPI modernes.
* Incertitude quant à l’avenir : compatibilité de moins en moins assurée avec les futures versions de .NET (9 et versions ultérieures).

Vous trouverez ci-dessous les principaux changements, les avantages de l’adoption de PythonNet3, ainsi que des solutions pour surmonter les obstacles courants liés à la migration.

Autre lecture recommandée : ce [précédent article de blog](https://dynamobim.org/pythonnet3-a-new-dynamo-python-to-fix-everything/) de Trygve Wastvedt.

La migration a donc été effectuée comme suit :

IronPython2 -> IronPython3 -> PythonNet3

![Distribution](../../.gitbook/assets/distribution.gif)

| **Caractéristiques**   | **IronPython 2.7**             | **IronPython 3**       |       **Python.NET 2.5.x (alias CPython3)**  | **Python.NET 3.x**|
| -------------- | -------------------------------|----------------------- | --------------                               | ------------------ |
| Concept principal | Implémentation de Python sur .NET (avec le DLR)|Implémentation de Python sur .NET (avec le DLR)| Passerelle vers CPython | Passerelle vers CPython  |
| Version de Python| Python 2.7 | Python 3.4 (actuellement)  | Python 2.7, Python 3.5 à 3.9  | Python 3.7+ (moderne) |
| Prise en charge de .NET|  .NET Framework et .NET Core/.NET 6/7/8\. Compatibilité incertaine avec les futures versions de .NET | .NET Framework et .NET Core/.NET 5+ |.NET Framework (principalement)  | .NET Framework et .NET Core/.NET 5+  |
| Compatibilité des bibliothèques     |**Faible**. Incompatible avec les bibliothèques Python qui utilisent des extensions C|**Faible**. Même limitation fondamentale que la version 2.7.| **Excellente**. Accès à l’ensemble de l’écosystème CPython.| **Excellente**. Accès à l’ensemble de l’écosystème PyPI moderne (NumPy, Pandas, etc.) 
| Performances     | Bonnes pour l’interopérabilité .NET pure |Bonnes pour l’interopérabilité .NET pure   | Dépendent de CPython. Léger surcoût lors des appels. |Dépendent de CPython. Léger surcoût lors des appels, mais haut niveau d’optimisation |
| Statut du projet Python     |**Obsolète**. N’est plus activement maintenu. |**Actif**. Version moderne, recommandée si vous choisissez IronPython |**Obsolète**. Remplacé par la version 3.x. | **Actif**. Référence du secteur en matière d’interopérabilité entre Python et .NET.|

### Observations sur l’ancien moteur CPython3
L’ancien moteur CPython3 était basé sur PythonNet 2.5 et présentait plusieurs limitations et inconvénients, notamment :

1. **Conversion coûteuse des collections .NET :** le moteur convertissait automatiquement et implicitement les collections .NET en listes Python natives. Cette approche était coûteuse en performances, car elle reposait sur une copie profonde des données. En outre, les modifications apportées à la liste Python n’étaient pas répercutées sur l’objet .NET d’origine.
2. **Difficulté d’implémentation des interfaces de classe .NET :** CPython3 (PythonNet 2.5) ne permettait pas d’utiliser facilement les interfaces de classe .NET.
3. **Problèmes liés à la surcharge de méthodes**
4. **Opérateurs arithmétiques binaires et unaires** non pris en compte pour les méthodes d’opérateurs C#
5. **Bogue d’itération** : en raison d’un bogue, toutes les instances de classes .NET étaient considérées comme itérables. Ce problème est résolu dans la nouvelle version.
