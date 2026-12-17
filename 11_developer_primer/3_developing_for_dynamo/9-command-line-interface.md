# Interface de ligne de commande Dynamo

`-o, -O, --OpenFilePath` Demandez à Dynamo d’ouvrir un fichier de commandes et d’exécuter les commandes qu’il contient à cet emplacement. Cette option n’est prise en charge que lors de l’exécution à partir de DynamoSandbox.  

`-c, -C, --CommandFilePath` Demandez à Dynamo d’ouvrir un fichier de commandes et d’exécuter les commandes qu’il contient à cet emplacement. Cette option n’est prise en charge que lors de l’exécution à partir de DynamoSandbox.  

`-v, -V, --Verbose` Demandez à Dynamo de générer toutes les évaluations qu’il effectue dans un fichier XML à l’emplacement spécifié.  

`-g, -G, --Geometry` Demandez à Dynamo de générer la géométrie de toutes les évaluations dans un fichier JSON à cet emplacement.  

`-h, -H, --help` Obtenez de l’aide.  

`-i, -I, --Import` Demandez à Dynamo d’importer un assemblage en tant que bibliothèque de nœuds. Cet argument devrait être un chemin de fichier vers un `.dll` unique. Si vous souhaitez importer plusieurs `.dlls`, écrivez-les en les séparant par un espace : `-i 'assembly1.dll' 'assembly2.dll'`.  

`--GeometryPath` Chemin relatif ou absolu vers un répertoire contenant ASM. Lorsqu’il est fourni, au lieu de rechercher ASM sur le disque dur, il sera chargé directement à partir de ce chemin.  

`-k, -K, --KeepAlive` Mode Keepalive, laissez le processus Dynamo s’exécuter jusqu’à ce que le chargement d’une extension l’arrête.  

`--HostName` Identifiez la variation Dynamo associée à l’hôte.  

`-s, -S, --SessionId` Identifiez l’ID de session d’analyse de l’hôte Dynamo.  

`-p, -P, --ParentId` Identifiez l’ID parent d’analyse de l’hôte Dynamo.  

`-x, -X, --ConvertFile` Lorsqu’il est utilisé avec l’indicateur `-O`, il ouvre un fichier `.dyn` à partir du chemin spécifié et le convertit en `.json`. Le fichier porte l’extension `.json` et se trouve dans le même répertoire que le fichier d’origine.  

`-n, -N, --NoConsole` La fenêtre de la console ne permet pas d’interagir avec la CLI en mode Keepalive.  

`-u, -U, --UserData` Spécifiez le dossier de données utilisateur à utiliser par PathResolver avec la CLI.  

`--CommonData` Spécifiez le dossier de données commun à utiliser par PathResolver avec la CLI.  

`--DisableAnalytics` Désactive l’analyse dans Dynamo pendant toute la durée de vie du processus.  

`--CERLocation` Spécifiez l’emplacement de l’outil de rapport des erreurs d’échec sur le disque.  

`--ServiceMode` Spécifiez le démarrage du mode de service.  



#### Pourquoi 
 Vous pourriez vouloir contrôler Dynamo à partir de la ligne de commande pour différentes raisons, notamment : 
 
 * Automatisation de nombreuses exécutions de Dynamo
 * Test des graphes Dynamo (voir également l’option -c lors de l’utilisation de DynamoSandbox)
 * Exécution d’une séquence de graphes Dynamo dans un ordre déterminé
 * Écriture de fichiers de commandes qui exécutent plusieurs exécutions en ligne de commande
 * Écriture d’un autre programme pour contrôler et automatiser l’exécution des graphes Dynamo et tirer parti des résultats de ces calculs

#### De quoi s’agit-il ?
L’interface de ligne de commande (DynamoCLI) vient compléter DynamoSandbox. Il s’agit d’un utilitaire de ligne de commande DOS ou terminal, conçu pour faciliter l’exécution de Dynamo au moyen d’arguments de ligne de commande. Dans sa première implémentation, il ne s’exécute pas de manière autonome : il doit être exécuté à partir du dossier qui contient les fichiers binaires Dynamo, car il dépend des mêmes DLL de base que Sandbox. Il n’est pas interopérable avec d’autres builds de Dynamo.

Il existe quatre façons d’exécuter la CLI : à partir d’une invite DOS, à partir de fichiers de commandes DOS et à partir d’un raccourci de bureau Windows dont le chemin est modifié pour inclure les indicateurs de ligne de commande spécifiés. La spécification de fichier DOS peut être complète ou relative. Les lecteurs mappés et la syntaxe des URL sont également pris en charge. La CLI peut également être générée avec Mono et exécutée à partir du terminal sous Linux ou Mac.

Les packages Dynamo sont pris en charge par l’utilitaire. Toutefois, vous ne pouvez pas charger de nœuds personnalisés (dyf), mais uniquement des graphes autonomes (dyn).

Lors des tests préliminaires, l’utilitaire CLI prend en charge les versions localisées de Windows et vous pouvez spécifier des arguments filespec avec des caractères ASCII majuscules.

La CLI est accessible via l’application DynamoCLI.exe. Cette application permet à un utilisateur ou à une autre application d’interagir avec le modèle d’évaluation Dynamo en appelant DynamoCLI.exe à l’aide d’une chaîne de commande. La chaîne en question devrait se présenter comme suit :
 
 `C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe -o "C:\someReallyCoolDynamoFile.Dyn"`
 
Cette commande indiquera à Dynamo d’ouvrir le fichier spécifié à *"C:\\someReallyCoolDynamoFile.Dyn"*, sans dessiner d’interface utilisateur, puis de l’exécuter. Dynamo se ferme lorsque l’exécution du graphe est terminée. 

**Nouveautés de la version 2.1** : l’application DynamoWPFCLI.exe. Cette application prend en charge tout ce que l’application DynamoCLI.exe prend en charge avec en plus l’option de géométrie (-g). L’application DynamoWPFCLI.exe est spécifique à Windows uniquement.

#### Remarques importantes

* La méthode préférée pour interagir avec DynamoCLI consiste à utiliser une interface d’invite de commande.
* À ce stade, vous devez exécuter DynamoCLI à partir depuis son emplacement d’installation dans le dossier [Version de Dynamo]. La CLI doit accéder aux mêmes fichiers .dll que Dynamo. Elle ne doit donc pas être déplacée.
* Vous devriez pouvoir exécuter des graphiques actuellement ouverts dans Dynamo, mais cela peut entraîner des effets secondaires imprévus.
* Tous les chemins d’accès aux fichiers sont entièrement compatibles avec DOS. Les chemins relatifs et complets devraient donc fonctionner, mais veillez à les mettre entre guillemets : *"C:path\\to\\file.dyn"* 
* DynamoCLI est une nouvelle fonctionnalité, encore en cours d’évolution. Pour le moment, la **CLI ne charge qu’un sous-ensemble** des bibliothèques Dynamo standard : tenez-en compte si un graphique ne s’exécute pas correctement. Ces bibliothèques sont spécifiées [ici](https://github.com/DynamoDS/Dynamo/blob/master/src/DynamoApplications/PathResolvers.cs#L28) 
* Actuellement, aucune sortie std n’est fournie si aucune erreur n’est rencontrée. Dans ce cas, la CLI se fermera simplement une fois l’exécution terminée.
 
#### Comment

`-o` : permet d’ouvrir un fichier .dyn dans Dynamo en mode sans interface graphique, puis d’exécuter le graphique.

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe -o "C:\someReallyCoolDynamoFile.Dyn"`

`-v` : peut être utilisé lorsque Dynamo s’exécute en mode sans interface (après avoir utilisé `-o` pour ouvrir un fichier). Cet indicateur itérera tous les nœuds du graphe et videra leurs valeurs de sortie dans un simple fichier XML. Étant donné que l’indicateur `--ServiceMode` peut forcer Dynamo à exécuter plusieurs évaluations de graphes, le fichier de sortie contiendra des valeurs pour chaque évaluation qui se produit.

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe -o "C:\someReallyCoolDynamoFile.Dyn" -p "C:\aFileWithPresetsInIt.dyn" --ServiceMode "all" -v "C:\output.xml"`

        
Le fichier XML de sortie se présentera sous la forme suivante :
``` XML
    <evaluations>
        <evaluation0>
            <Node guid="e2a6a828-19cb-40ab-b36c-cde2ebab1ed3">
                <output0 value="str" />
            </Node>
            <Node guid="67139026-e3a5-445c-8ba5-8a28be5d1be0">
                <output0 value="C:\Users\Dale\state1.txt" />
            </Node>
            <Node guid="579ebcb8-dc60-4faa-8fd0-cb361443ed94">
                <output0 value="null" />
            </Node>
        </evaluation0>
        <evaluation1>
            <Node guid="e2a6a828-19cb-40ab-b36c-cde2ebab1ed3">
                <output0 value="str" />
            </Node>
            <Node guid="67139026-e3a5-445c-8ba5-8a28be5d1be0">
                <output0 value="C:\Users\Dale\state2.txt" />
            </Node>
            <Node guid="579ebcb8-dc60-4faa-8fd0-cb361443ed94">
                <output0 value="null" />
            </Node>
        </evaluation1>
    </evaluations>
```
`-g` : peut être utilisé lorsque Dynamo s’exécute en mode sans interface (après avoir utilisé `-o` pour ouvrir un fichier). Cet indicateur générera le graphe, puis videra la géométrie résultante dans un fichier JSON. 

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoWPFCLI.exe -o "C:\someReallyCoolDynamoFile.Dyn" -g "C:\geometry.json"`
  
Le fichier de géométrie JSON se présentera sous la forme suivante :

 TBD - Travail en cours

`-h` : utilisez cette option pour obtenir une liste des options possibles

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe -h`

L’indicateur -i peut être utilisé plusieurs fois pour importer les différents assemblages nécessaires à l’exécution du graphique que vous essayez d’ouvrir.

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe -o "C:\someReallyCoolDynamoFile.Dyn" -i"a.dll" -i"aSecond.dll"`

L’indicateur -l permet d’exécuter Dynamo avec un autre paramètre régional. Mais en général, le paramètre régional n’a pas d’incidence sur les résultats du graphique

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe -o "C:\someReallyCoolDynamoFile.Dyn" -l "de-DE"`

L’indicateur --GeometryPath permet de faire pointer DynamoSandbox ou la CLI vers un ensemble précis de fichiers binaires ASM. Utilisez-le comme suit :

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoSandbox.exe --GeometryPath "\pathToGeometryBinaries\"`

ou

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoSandbox.exe --GeometryPath "\pathToGeometryBinaries\"`

L’indicateur -k permet de laisser le processus Dynamo en cours d’exécution jusqu’à ce qu’une extension chargée l’arrête.

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe -k`

L’indicateur --HostName permet d’identifier la variante de Dynamo associée à l’hôte.

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe --HostName "DynamoFormIt"`

ou

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoSandbox.exe --HostName "DynamoFormIt"`

L’indicateur -s permet de préciser l’ID de session d’analyse de l’hôte Dynamo

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe -s [HostSessionId]`

L’indicateur -p permet de préciser l’ID parent d’analyse de l’hôte Dynamo

`C:\Program Files\Dynamo\Dynamo Core\[Dynamo Version]\DynamoCLI.exe -p "RVT&2022&MUI64&22.0.2.392"`
