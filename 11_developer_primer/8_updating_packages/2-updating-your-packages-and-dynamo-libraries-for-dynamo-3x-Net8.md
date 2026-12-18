# Atualizar os pacotes e as bibliotecas do Dynamo para Dynamo 3.x e NET8

### Introdução <a href="#introduction" id="introduction"></a>

Esta seção contém informações sobre problemas que podem ocorrer durante a migração dos gráficos, dos pacotes e das bibliotecas para o Dynamo 3.x.

O Dynamo 3.0 é uma versão principal e algumas APIs foram alteradas ou removidas. A maior alteração que provavelmente afetará você como desenvolvedor ou usuário do Dynamo 3.x é a mudança para .NET8.

Dotnet/.NET é o tempo de execução que alimenta a linguagem C# na qual o Dynamo está escrito. Atualizamos para uma versão moderna deste tempo de execução junto com o resto do ecossistema da Autodesk.

Você pode ler mais em [nossa postagem de blog](https://dynamobim.org/dynamo-on-net-8/).
***

### Compatibilidade dos pacotes <a href="#package-compatibility" id="package-compatibility"></a>

#### Usar pacotes do Dynamo 2.x no Dynamo 3.x 
Como o Dynamo 3.x agora é executado no tempo de execução do .NET8, não é garantido que os pacotes que foram criados para o Dynamo 2.x (*usando o .NET48*) funcionem no Dynamo 3.x. Quando você tentar fazer download de um pacote no Dynamo 3.x que foi publicado de uma versão do Dynamo inferior a 3.0, receberá um aviso de que o pacote é de uma versão anterior do Dynamo. 

**Isso não significa que o pacote não funcionará** É simplesmente um aviso de que podem ocorrer problemas de compatibilidade e, em geral, é uma boa ideia verificar se há uma versão mais recente que tenha sido criada especificamente para o Dynamo 3.x.

Você também pode observar esse tipo de aviso nos arquivos de registro do Dynamo no momento da carga do pacote. Se tudo estiver funcionando corretamente, será possível ignorá-lo.

#### Usar pacotes do Dynamo 3.x no Dynamo 2.x 

É muito improvável que um pacote compilado para o Dynamo 3.x (*usando .Net8*) funcione no Dynamo 2.x. Você também verá um aviso ao fazer o download de pacotes criados para versões mais recentes do Dynamo enquanto usa uma versão mais antiga.

#### Compatibilidade do .NET entre versões secundárias

A compatibilidade entre as versões secundárias do Dynamo não é garantida apenas porque a superfície da API do pacote não foi alterada. Depende especificamente se a versão subjacente do .NET é a mesma:

> 1. Mesma versão do .NET entre as versões: se um pacote for compilado para o Dynamo 3.(N+1) e essa versão usar o mesmo runtime do .NET que >Dynamo 3.N, o pacote provavelmente também funcionará bem no 3.N, desde que o pacote não use nenhuma API que tenha sido alterada ou adicionada entre essas versões.
>2. Versão diferente do .NET entre versões: Se o Dynamo 3.(N+1) tiver avançado para uma nova versão principal do .NET (por exemplo, .NET 8 → .NET 10) enquanto o 3.N >ainda estiver na versão mais antiga, um pacote compilado para o 3.(N+1) não será seguro para uso no 3.N. A incompatibilidade de runtime pode fazer com que ele falhe ou se comporte de forma imprevisível (APIs ausentes, incompatibilidade binária etc.).

