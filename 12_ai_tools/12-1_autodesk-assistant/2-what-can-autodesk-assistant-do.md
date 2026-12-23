# Autodesk Assistant 可以做什么？

Autodesk Assistant 支持执行许多操作，并将利用库节点、包含 DesignScript 的代码块和自定义 Python 节点。Autodesk Assistant 还能够使用彩色区域和文本组织和注释 Dynamo 脚本。

### 基本列表管理

Autodesk Assistant 非常适合自动执行重复和乏味的小型简单任务。在此示例中，Autodesk Assistant 创建两个点列表，然后用直线将它们连接起来，连接时偏移量为 2。
确切的提示是：*我希望两组点位于一条彼此平行的直线上。每个集合应有 10 个点。然后用直线连接这些点，并将要连接的点偏移 2。*



### 调试

Autodesk Assistant 可以调试或解决 Dynamo 脚本中可能出现的任何警告或错误。在以下脚本中，可以看到 **List.GetItemAtIndex** 节点中预期的输入类型不匹配。 



在此示例中，使用 Autodesk Assistant 调试了脚本并修复了输入问题。确切的提示是：*请修复画布上的警告*



Autodesk Assistant 发现，在应使用数字或整数的情况下，字符串被用作输入，并纠正了该问题。

### 几何图形

Autodesk Assistant 可以创建复杂的几何图形，并会尽力匹配给定的查询。简明的说明是获得预期结果的关键。在此示例中，系统要求 Autodesk Assistant 创建 10 个球体，每次直径增加 1 个单位，起始直径为 1。这些球体将放置在一个向上延伸的螺旋中。确切的提示如下：*我想要 10 个球体，每个球体的直径都比上一个大 1 个单位，从 1 开始。将它们沿螺旋向上排列。*

![](../../.gitbook/assets/AA_Geom_query.jpg)


Autodesk Assistant 会尽量匹配此请求，如此处创建的几何图形所示。
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


Autodesk Assistant 能够生成节点、自定义代码块和 Python 节点，但如果未指定，将趋向于代码块。

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

如有需要，Autodesk Assistant 可以重写脚本，优先使用特定的方法。

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

脚本将按需要重写。

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

然而，结果可能略有不同，特别是在一开始就没有给出某些变量的情况下。

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

如前所述，如果需要，Autodesk Assistant 还可以创建 Python 节点。

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

Autodesk Assistant 将再次以请求的格式重写脚本，并可能再次对结果进行一些细微更改。

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### 数据操作

 Autodesk Assistant 可以使用 Revit 节点搜索附加到 Dynamo 文件的 Revit 文档，以便提取有关 Revit 模型的信息。在此特定示例中，已将示例 Revit 项目加载到程序中，并将使用 Autodesk Assistant 查询该模型的相关信息。 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

此处的提示是：*请获取此模型中厚度小于 200mm 的所有墙的总长度*。可以看出，Autodesk Assistant 利用脚本来收集有关模型的请求信息，然后将其显示在 Autodesk Assistant 聊天窗口中。

![](../../.gitbook/assets/AA_Data_Results.jpg)

如果需要，也可以使用此脚本并将其应用于其他模型。

![](../../.gitbook/assets/AA_Data_Script.jpg)

### 搜索功能

> 1. Autodesk Assistant 可以使用 Web 搜索可能已存在于其他位置的脚本，然后重新创建脚本或将其复制到画布中



### 真实世界的参照

由于 Autodesk Assistant 可以访问 Internet，因此它还可以搜索真实世界的参照，以便重新创建已经存在的建筑或形状。在此示例中，系统要求 Autodesk Assistant 创建一个几何形状，以匹配伦敦标志性的小黄瓜大厦（也称为 30 St Marys Axe）。 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

为简单起见，提示只是创建几何形状，而不是完整的 Revit 图元。
完整的提示是：*我想要一个脚本来重现伦敦的小黄瓜大厦（又称 30 St Mary Axe）。脚本目前只需创建几何图形，我还不需要 Revit 图元。*

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

可以看出，几何形状与确切形状并不完全匹配，需要一些额外的节点才能达到正确的方向。 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

不过，翻转之后，这个形状与小黄瓜大厦的形态有些相似；尤其是其中提供了可微调的输入，因此不难得到一个能被认出是小黄瓜大厦的造型。 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)