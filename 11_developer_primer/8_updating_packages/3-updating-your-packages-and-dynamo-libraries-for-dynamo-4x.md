# Mise à jour des packages et des bibliothèques Dynamo pour Dynamo 4.x

### Introduction <a href="#introduction" id="introduction"></a>

Cette section contient des informations sur les problèmes que vous pouvez rencontrer lors de la migration de vos graphiques, modules et bibliothèques vers Dynamo 4.x. Contenu de Dynamo 4.0 :

* Améliorations importantes des performances
* Mises à jour de stabilité et de correction de bogues
* Modernisation du code base
* Suppression des API marquées comme obsolètes dans les versions 1.x
* Mise à jour majeure de l’environnement d’exécution de .NET 8 vers .NET 10
* PythonNet3 est désormais le moteur Python par défaut pour tous les nouveaux nœuds Python

L’activité de migration vers .NET 10 garantit que Dynamo reste aligné sur la feuille de route technologique de Microsoft, bien avant la fin de la prise en charge de .NET 8 en novembre 2026.

Au lancement de Dynamo 4.0, il vous sera demandé d’effectuer la mise à jour vers .NET 10 si ce n’est pas déjà fait. Les auteurs de packages doivent mettre à jour leurs projets vers la cible .NET 10 pour garantir une compatibilité totale.

Tous les nouveaux nœuds Python créés dans Dynamo 4.0 et versions ultérieures commencent par PythonNet3. Ne vous inquiétez pas de la rétrocompatibilité : pour ceux qui utilisent plusieurs versions de logiciels (p. ex. Revit ou Civil 3D 2025/2026), installez le package PythonNet3 Engine dans Dynamo 3.3–3.6 pour maintenir la compatibilité. Vous trouverez des informations complémentaires [ici](https://dynamobim.org/dynamo-core-4-0-release/).

L’API et les nœuds marqués comme obsolètes dans les versions 1.x ont été supprimés dans Dynamo 4.0. Vous pouvez consulter la [liste complète des modifications ici](https://github.com/DynamoDS/Dynamo/wiki/API-Changes-in-Dynamo-4.0.0).

## Compatibilité des modules <a href="#package-compatibility" id="package-compatibility"></a>

### Utilisation des packages Dynamo 2.x et 3.x dans Dynamo 4.x 
Comme Dynamo 4.x utilise désormais l’environnement d’exécution .NET 10, rien ne garantit que les packages créés pour Dynamo 2.x (*avec .NET48*) et pour Dynamo 3.x (*avec .NET 8*) fonctionneront dans Dynamo 4.x. Lorsque vous tentez de télécharger dans Dynamo 4.x un package publié à partir d’une version antérieure à Dynamo 4.0, un avertissement vous indique que le package provient d’une version antérieure de Dynamo.

**Cela ne signifie pas que le package ne fonctionnera pas.** Il s’agit simplement d’un avertissement indiquant que des problèmes de compatibilité peuvent survenir. En général, il est conseillé de vérifier si une version plus récente a été spécialement conçue pour Dynamo 4.x.

Vous pouvez également remarquer ce type d'avertissement dans vos fichiers journaux Dynamo au moment du chargement du module. Si tout fonctionne correctement, vous pouvez l'ignorer.

### Utilisation des packages Dynamo 4.x dans Dynamo 2.x 

Il est très peu probable qu’un package créé pour Dynamo 4.x (_avec .NET 10_) fonctionne dans Dynamo 2.x. L’avertissement ci-dessous s’affiche également lorsque vous tentez d’installer des packages conçus pour Dynamo 4.x dans Dynamo 2.x.

![Avertissement de compatibilité des packages](../../.gitbook/assets/6-2-packages-new-version-compatibility-warning.png)

#### Utilisation des packages Dynamo 4.x dans Dynamo 3.x

Un package créé pour Dynamo 4.x (_avec .NET 10_) peut fonctionner dans Dynamo 3.x si toutes les API qu’il utilise existent dans .NET 8. Toutefois, rien ne garantit qu’il fonctionnera. L’avertissement ci-dessous s’affiche également lorsque vous tentez d’installer dans Dynamo 3.x des packages créés pour Dynamo 4.x :

> Voulez-vous vraiment installer [nom et version du package] ? La compatibilité de cette version avec votre configuration n’a pas été vérifiée. Il est possible qu’elle ne fonctionne pas comme prévu.

![Avertissement de compatibilité des packages](<../../.gitbook/assets/package-version-incompatibility-warning.jpg>)

### Icônes personnalisées dans .NET 10
Comme Dynamo est désormais généré avec l’environnement d’exécution .NET 10.0, son mécanisme de gestion des packages d’icônes a été adapté aux modifications apportées à cet environnement. Les icônes bitmap incorporées dans un fichier .resx ne sont plus prises en charge. L’option recommandée est l’incorporation sous forme de Byte[]

**Ancien format de ressource incorporée**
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

**Format de ressource incorporée .NET 10**

```xml
  <assembly alias="System.Windows.Forms" name="System.Windows.Forms, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089" />
  <data name="DefaultCustomNode.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
    <value>Resources\DefaultCustomNode.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
```
Pour en savoir plus, consultez la page [Migration des icônes de nœud](<4-migrating-node-icons.md>)

Il est recommandé de modifier le fichier .csproj de votre projet afin qu’il cible à la fois .NET 8 et .NET 10.

```xml
<TargetFrameworks>net8.0;net10.0</TargetFrameworks>
```

Vous garantissez ainsi :

* la prise en charge des versions de Dynamo hébergées par Revit toujours sous .NET 8 ;
* la compatibilité avec la version autonome Dynamo 4.x sous .NET 10.
