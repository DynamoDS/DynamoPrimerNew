# Autodesk Assistant 可以做什麼？

Autodesk Assistant 能夠執行許多作業，將使用資源庫節點、內有 designscript 的 Code Block 和自訂 Python 節點。Autodesk Assistant 也能夠使用彩色區域和文字來組織和標註 Dynamo 腳本。

### 基本清單管理

Autodesk Assistant 非常適合自動執行重複且繁瑣的小型簡單工作。在此範例中，Autodesk Assistant 會建立兩個點清單，然後用偏移量為 2 的線連接這些點。
確切的提示是：*我想要兩組點，分別位於彼此平行的線上。每一組各有十個點。然後用線將這些點連接起來，將要連接的點偏移兩個單位。*



### 除錯

Autodesk Assistant 可以除錯或解決 Dynamo 腳本中可能發生的任何警告或錯誤。在以下腳本中，可以看到 **List.GetItemAtIndex** 節點中預期的輸入類型不相符。 



在此實例中使用了 Autodesk Assistant 除錯腳本並修正輸入問題。確切的提示是：*請修正圖元區上的警告*



Autodesk Assistant 發現輸入原本應該使用數字或整數卻使用了字串，並更正了問題。

### 幾何圖形

Autodesk Assistant 可以建立複雜的幾何圖形，並盡力符合給定的查詢。簡潔的說明是獲得預期結果的關鍵。在此範例中，Autodesk Assistant 被要求從直徑 1 開始，之後每個直徑都增加 1 個單位，建立 10 個圓球。將這些圓球放在一個向上升的螺旋線中。確切的提示如下：*我想要 10 個圓球，直徑從 1 開始，之後每個直徑都比上一個大 1 個單位。將這些圓球放在向上升的螺旋線中。*

![](../../.gitbook/assets/AA_Geom_query.jpg)


Autodesk Assistant 會盡力符合這個要求，從這裡建立的幾何圖形可以看到結果。
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


Autodesk Assistant 能夠生成節點、自訂 Code Block 和 Python 節點，但如果未指定，則會傾向建立 Code Block。

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

如果要求，Autodesk Assistant 可以重新編寫腳本，在需要時優先使用特定方法。

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

腳本將根據需要重新編寫。

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

然而，如果一開始就沒有給出某些變數，結果可能會略有不同。

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

如前所述，如果需要，Autodesk Assistant 也可以建立 Python 節點。

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

Autodesk Assistant 會再次以要求的格式重新編寫腳本，但同樣地，結果可能會有一些細微的變化。

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### 資料處理

 Autodesk Assistant 可以使用 Revit 節點搜尋連接到 Dynamo 檔案的 Revit 文件，擷取有關該 Revit 模型的資訊。在此特定範例中，範例 Revit 專案已載入程式中，將使用 Autodesk Assistant 對模型進行查詢。 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

這裡的提示是：*請取得此模型中厚度小於 200mm 之所有牆的合併長度*。可以看到，Autodesk Assistant 使用腳本收集要求的模型資訊，然後顯示在 Autodesk Assistant 交談視窗中。

![](../../.gitbook/assets/AA_Data_Results.jpg)

如果需要，之後也可以採用此腳本並套用到其他模型。

![](../../.gitbook/assets/AA_Data_Script.jpg)

### 搜尋功能

> 1. Autodesk Assistant 可以使用網路搜尋其他地方已有的腳本，然後重建腳本或將腳本複製到圖元區中



### 真實世界參考

由於 Autodesk Assistant 可以存取網際網路，因此也可以搜尋真實世界的參考，重建已經存在的建築或形狀。在此範例中，Autodesk Assistant 被要求建立一個符合倫敦標誌性小黃瓜 (Gherkin) 建築 (也稱為 30 St Marys Axe) 的幾何圖形形狀。 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

為了簡單起見，提示只是要建立幾何形狀，不是完整的 Revit 元素。
完整的提示是：*我想要一個腳本來重現倫敦的小黃瓜建築，也稱為 30 st Mary Axe。腳本現在可以只建立幾何圖形，我還不需要 Revit 元素。*

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

可以看出，幾何圖形不太符合確切的形狀，需要一些額外的節點才能達成正確的方位。 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

不過，將形狀翻轉後，就有點類似小黃瓜建築的造型，加上可微調各個輸入，要得到一個可一眼認出是小黃瓜的形狀，並不是難事。 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)