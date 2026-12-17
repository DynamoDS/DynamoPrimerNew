# Utilisation de types COM (interopérabilité) dans les packages Dynamo

## Informations générales sur les types d’interopérabilité

Que sont les types COM ? [https://learn.microsoft.com/fr-fr/windows/win32/com/the-component-object-model](https://learn.microsoft.com/fr-fr/windows/win32/com/the-component-object-model)

La méthode standard pour utiliser des types COM en C# consiste à référencer les assemblages d’interopérabilité primaires (en substance, une vaste collection d’API) et à les fournir avec votre package.

Une autre solution consiste à incorporer les PIA (assemblages d’interopérabilité primaires) dans votre assemblage géré. En pratique, cette solution n’inclut que les types et les membres réellement utilisés par un assemblage géré. Cependant, cette approche pose d’autres problèmes comme l’équivalence des types.

Cet article décrit assez bien le problème :

* [https://learn.microsoft.com/fr-fr/dotnet/framework/interop/type-equivalence-and-embedded-interop-types](https://learn.microsoft.com/fr-fr/dotnet/framework/interop/type-equivalence-and-embedded-interop-types)

## Comment Dynamo gère l’équivalence des types ?

Dynamo délègue l’équivalence des types à l’environnement d’exécution .NET (dotnet). Par exemple, si deux types avec le même nom et le même espace de noms proviennent d’assemblages différents, ils ne seront pas considérés comme équivalents, et Dynamo signalera une erreur lors du chargement des assemblages en conflit. En ce qui concerne les types d’interopérabilité, Dynamo vérifie si les types d’interopérabilité sont équivalents à l’aide de l’[API IsEquivalentTo](https://learn.microsoft.com/fr-fr/dotnet/api/system.type.isequivalentto?view=net-9.0)

## Comment éviter les conflits entre les types d’interopérabilité intégrés ?

Certains packages ont déjà été créés avec des types d’interopérabilité incorporés (p. ex. CivilConnection). Le chargement de deux packages contenant des assemblages d’interopérabilité incorporés qui ne sont pas considérés comme équivalents (versions différentes, selon la définition donnée [ici](https://learn.microsoft.com/en-us/dotnet/framework/interop/type-equivalence-and-embedded-interop-types)) provoque l’erreur `package load error`. C’est pourquoi il est conseillé aux auteurs de packages d’utiliser la liaison dynamique (ou liaison tardive) pour les types d’interopérabilité (cette solution est également décrite [ici](https://blogs.iis.net/samng/the-pain-of-deploying-primary-interop-assemblies)).

Vous pouvez suivre cet exemple :

```c#
public class Application
    {
        string m_sProdID = "SomeNamespace.Application";
        public dynamic m_oApp = null; // Use dynamic so you do not need the PIA types

        public Application()
        {
            this.GetApplication();
        }

        internal void GetApplication()
        {
            try

            {
                m_oApp = System.Runtime.InteropServices.Marshal.GetActiveObject(m_sProdID);
            }
            catch (Exception /*ex*/)
            {}
        }
    }
```
