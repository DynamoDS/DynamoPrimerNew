# O que o Autodesk Assistant pode fazer?

O Autodesk Assistant é capaz de realizar muitas operações e usará nós da biblioteca, blocos de código com DesignScript e nós Python personalizados. O Autodesk Assistant também é capaz de organizar e anotar scripts do Dynamo usando regiões coloridas e texto.

### Gerenciamento básico de listas

O Autodesk Assistant é perfeito para automatizar tarefas pequenas e simples que, de outra forma, seriam repetitivas e tediosas. Neste exemplo, o Autodesk Assistant cria duas listas de pontos e, em seguida, as conecta com linhas com um deslocamento de duas unidades.
O prompt exato é: *Eu gostaria de dois conjuntos de pontos em uma linha paralela entre si. Cada conjunto deve ter dez pontos. Em seguida, conecte os pontos com linhas e desloque os pontos que estão sendo conectados por dois.*



### Depuração

O Autodesk Assistant pode depurar ou resolver os avisos ou erros que possam estar ocorrendo em um script do Dynamo. No script a seguir, é possível ver que há uma incompatibilidade no tipo de entrada esperado em um nó **List.GetItemAtIndex**. 



Nesta instância, o Autodesk Assistant foi usado para depurar o script e corrigir o problema de entrada. O prompt exato foi: *corrija o aviso na tela*



O Autodesk Assistant identificou que uma sequência de caracteres estava sendo usada como entrada quando um número ou número inteiro deveria ter sido usado e corrigiu o problema.

### Geometria

O Autodesk Assistant pode criar geometria complexa e tentará corresponder da melhor forma possível a uma determinada consulta. Instruções concisas são fundamentais para obter os resultados desejados. Neste exemplo, o Autodesk Assistant está sendo solicitado a criar 10 esferas cujo diâmetro aumenta em 1 unidade a cada vez, começando com um diâmetro de 1. As esferas devem ser colocadas em uma espiral ascendente. O prompt exato é: *Eu gostaria de 10 esferas, cada uma com um diâmetro 1 unidade maior que o anterior, começando em um. Coloque-os em uma espiral ascendente.*

![](../../.gitbook/assets/AA_Geom_query.jpg)


O Autodesk Assistant tenta atender a essa solicitação, como pode ser visto pela geometria criada aqui.
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


O Autodesk Assistant é capaz de gerar nós, blocos de código personalizados e nós Python, mas se nada for especificado, tenderá para blocos de código.

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

Se solicitado, o Autodesk Assistant poderá reescrever um script para priorizar o uso de um método específico, se desejado.

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

O script será reescrito conforme desejado.

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

No entanto, os resultados podem ser ligeiramente diferentes, especialmente se certas variáveis não foram fornecidas em primeiro lugar.

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

Como mencionado, o Autodesk Assistant também pode criar nós Python, se for isso o desejado.

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

O Autodesk Assistant reescreverá novamente o script no formato solicitado, sendo possível fazer algumas pequenas alterações nos resultados.

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### Manipulação de dados

 O Autodesk Assistant pode usar nós do Revit para pesquisar no documento do Revit anexado ao arquivo do Dynamo para extrair informações sobre o modelo do Revit. Neste exemplo específico, uma amostra de projeto do Revit foi carregada no programa e o Autodesk Assistant será usado para fazer consultas sobre o modelo. 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

O prompt usado aqui foi: *Obtenha o comprimento total de todas as paredes neste modelo que tenham menos de 200 mm de espessura*. Como pode ser visto, o Autodesk Assistant usou um script para coletar as informações solicitadas sobre o modelo e, em seguida, exibiu-as na janela de bate-papo do Autodesk Assistant.

![](../../.gitbook/assets/AA_Data_Results.jpg)

Esse script também pode ser usado e aplicado a outros modelos, se desejado.

![](../../.gitbook/assets/AA_Data_Script.jpg)

### Funções de pesquisa

> 1. O Autodesk Assistant pode usar a Web para pesquisar scripts que já possam existir em outros lugares e recriá-los ou copiá-los para a tela



### Referências do mundo real

Como o Autodesk Assistant tem acesso à Internet, ele também pode pesquisar referências do mundo real para recriar edifícios ou formas que já existem. Neste exemplo, foi solicitado ao Autodesk Assistant que criasse uma forma de geometria que correspondesse à icônica construção Gherkin (também conhecida como 30 St Marys Axe) em Londres. 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

Para simplificar, o prompt usado foi apenas para criar uma forma geométrica, não elementos completos do Revit.
O prompt completo foi: *Eu gostaria de um script que recriasse a construção de gherkin, também conhecida como 30 st mary axe, em Londres. O script pode simplesmente criar a geometria por enquanto; ainda não preciso de elementos do Revit.*

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

Como pode ser visto, a geometria não corresponde exatamente à forma exata e requer alguns nós adicionais para atingir a orientação correta. 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

No entanto, depois que a forma foi invertida, ela se assemelha um pouco ao formato do edifício Gherkin e, principalmente por haver entradas que permitem microajustes, não é difícil chegar a uma forma que seja reconhecível como o Gherkin. 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)