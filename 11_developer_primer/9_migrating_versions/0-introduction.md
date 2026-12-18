# Trabalhar com o Python3

### Introdução <a href="#introduction" id="introduction"></a>

Com o [lançamento do Dynamo 4.0](https://dynamobim.org/dynamo-core-4-0-release/), a equipe do Dynamo anunciou que o Dynamo_PythonNet3 é o novo mecanismo Python para Dynamo, baseado no CPython 3.11 e na biblioteca Python.NET v3. Essa alteração representa um momento significativo na evolução contínua dos scripts Python no Dynamo. A introdução do PythonNet3 é um marco em comparação com a implementação anterior do CPython3 (com base no PythonNet 2.5). Embora a versão anterior pudesse ser frustrante devido à falta de flexibilidade no ecossistema .NET, o PythonNet3 preenche essas lacunas de forma eficaz.

Esse novo mecanismo cumpre a difícil tarefa de conciliar dois mundos: oferece interoperabilidade comparável à do IronPython, ao mesmo tempo em que finalmente desbloqueia o acesso ao ecossistema Python moderno e às suas poderosas bibliotecas baseadas em C (NumPy, Pandas etc.).

Para os desenvolvedores que ainda dependem do IronPython 2.7, chegou a hora de migrar. Além das vantagens técnicas do PythonNet3, continuar a usar o mecanismo antigo apresenta riscos reais:

* Obsolescência técnica: o Python 2.7 chegou ao fim da vida útil e não recebe mais manutenção.
* Segurança: a presença de vulnerabilidades conhecidas (por exemplo, urllib2) que nunca serão corrigidas.
* Limitações: total impossibilidade de usar pacotes modernos do PyPI.
* Incerteza futura: compatibilidade cada vez mais incerta com versões futuras do .NET (9 ou superior).

Abaixo estão detalhadas as principais alterações, os benefícios da adoção do PythonNet3 e as soluções para obstáculos comuns de migração.

Como leitura complementar recomendada, veja esta [postagem de blog anterior](https://dynamobim.org/pythonnet3-a-new-dynamo-python-to-fix-everything/) de Trygve Wastvedt.

A migração a seguir foi, portanto, executada da seguinte forma:

IronPython2 -> IronPython3 -> PythonNet3

![Distribuição](../../.gitbook/assets/distribution.gif)

| **Recursos**   | **IronPython 2.7**             | **IronPython 3**       |       **Python.NET 2.5.x (alias CPython3)**  | **Python.NET 3.x**|
| -------------- | -------------------------------|----------------------- | --------------                               | ------------------ |
| Conceito principal | Implementação do Python no .NET (com DLR)|Implementação do Python no .NET (com DLR)| Gateway para o CPython | Gateway para o CPython  |
| Versão Python| Python 2.7 | Python 3.4 (atualmente)  | Python 2.7, Python 3.5 – 3.9  | Python 3.7 ou superior (moderno) |
| Suporte para .NET|  .NET Framework e .Net Core/.NET 6/7/8 Compatibilidade incerta com versões futuras do .NET | .NET Framework e .NET Core/.NET 5 ou superior |.NET Framework (principalmente)  | .NET Framework e .NET Core/.NET 5 ou superior  |
| Compatibilidade de bibliotecas     |**Fraca**. Incompatível com bibliotecas Python que usam extensões C|**Fraca**. Mesma limitação fundamental da v2.7.| **Excelente**. Acesso a todo o ecossistema CPython.| **Excelente**. Acesso a todo o ecossistema PyPI moderno (NumPy, Pandas, etc.) 
| Desempenho     | Bom para pura interoperabilidade .NET |Bom para pura interoperabilidade .NET   | Depende do CPython. Leve sobrecarga para chamadas. |Depende do CPython. Leve sobrecarga para chamadas, mas altamente otimizado |
| Status do projeto Python     |**Obsoleto**. Não é mais mantido ativamente. |**Ativo**. A versão moderna e recomendada se você escolher o IronPython |**Obsoleto**. Substituído pela versão 3.x. | **Ativo**. O padrão do setor para interoperabilidade Python/.NET.|

### Observações sobre o mecanismo CPython3 anterior
O mecanismo CPython3 anterior era baseado no PythonNet 2.5 e tinha várias limitações e desvantagens, incluindo:

1. **Conversão cara de coleções .NET:** o mecanismo executava uma conversão automática e implícita de coleções .NET em listas nativas do Python. Essa abordagem custava caro em termos de desempenho devido à cópia profunda dos dados. Além disso, as alterações feitas na lista do Python não eram refletidas no objeto .NET original.
2. **Dificuldade na implementação de interfaces de classe .NET:** no CPython3 (PythonNet 2.5) era impossível usar facilmente as interfaces de classe .NET.
3. **Problemas com sobrecarga de métodos**
4. **Operadores aritméticos binários e unários** não levados em conta para métodos de operadores em C#
5. **Bug de iteração**: um bug fazia com que todas as instâncias de classes .NET fossem consideradas iteráveis, problema que foi corrigido na versão mais recente.
