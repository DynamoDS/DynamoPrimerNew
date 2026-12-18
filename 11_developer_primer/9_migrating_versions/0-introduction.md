# 使用 Python3

### 簡介 <a href="#introduction" id="introduction"></a>

[Dynamo 4.0](https://dynamobim.org/dynamo-core-4-0-release/) 發行時，Dynamo 團隊曾分享過 Dynamo_PythonNet3 是基於 CPython 3.11 和 Python.NET v3 資源庫，適用於 Dynamo 的新 Python 引擎。在 Dynamo 的 Python 腳本持續演進的過程中，這項變更是一個重大的時刻。相較於先前的 CPython3 實作 (基於 PythonNet 2.5)，導入 PythonNet3 是一個里程碑。雖然後者在 .NET 生態系統中可能因為缺乏靈活性而無法讓人滿意，但 PythonNet3 有效彌補了這些不足。

這個新引擎成功克服艱鉅的挑戰，將兩個領域結合在一起：其互通性不僅媲美 IronPython，同時最終能讓使用者存取現代 Python 生態系統及其強大的 C 語言資源庫 (NumPy、Pandas 等)。

對於仍依賴 IronPython 2.7 的開發人員來說，現在是移轉的最好時機。除了 PythonNet3 的技術優勢之外，繼續使用舊引擎會真實帶來風險：

* 技術過時：Python 2.7 已到達其生命週期終點，不再進行維護。
* 安全性：存在永遠不會修補的已知弱點 (例如 urllib2)。
* 限制：完全無法使用現代的 PyPI 套件。
* 未來不確定性：與未來版本的 .NET (9+) 相容性越來越不確定。

下面詳細介紹主要變化、採用 PythonNet3 的好處，以及移轉常見障礙的解決方法。

推薦進一步閱讀 Trygve Wastvedt 的這篇[部落格舊文](https://dynamobim.org/pythonnet3-a-new-dynamo-python-to-fix-everything/)。

因此，後續的移轉過程如下：

IronPython2 -> IronPython3 -> PythonNet3

![分配](../../.gitbook/assets/distribution.gif)

| **功能**   | **IronPython 2.7**             | **IronPython 3**       |       **Python.NET 2.5.x (又稱 CPython3)**  | **Python.NET 3.x**|
| -------------- | -------------------------------|----------------------- | --------------                               | ------------------ |
| 主要概念 | 在 .NET 上實作 Python (使用 DLR)|在 .NET 上實作 Python (使用 DLR)| 通往 CPython 的閘道 | 通往 CPython 的閘道  |
| Python 版本| Python 2.7 | Python 3.4 (目前)  | Python 2.7、Python 3.5 - 3.9  | Python 3.7+ (現代) |
| .NET 支援|  .NET Framework 和 .NET Core/.NET 6/7/8 與未來版本的 .NET 相容性不確定 | .NET Framework 和 .NET Core/.NET 5+ |.NET Framework (主要)  | .NET Framework 和 .NET Core/.NET 5+  |
| 資源庫相容性     |**弱**。與使用 C 延伸的 Python 資源庫不相容|**弱**。與 2.7 版的基本限制相同。| **極佳**。可存取整個 CPython 生態系統。| **極佳**。可存取整個現代 PyPI 生態系統 (NumPy、Pandas 等) 
| 效能     | 在單純的 .NET 互通性方面良好 |在單純的 .NET 互通性方面良好   | 取決於 CPython。呼叫過程會有輕微的額外負擔。 |取決於 CPython。呼叫過程會有輕微的額外負擔，但已經過高度最佳化。 |
| Python 專案的狀態     |**過時**。不再積極維護。 |**現行**。如果您選擇 IronPython，這是現代的建議版本 |**過時**。已被 3.x 版取代。 | **現行**。Python/.NET 互通性的業界標準。|

### 對上一個 CPython3 引擎的觀察
先前的 CPython3 引擎奠基於 PythonNet 2.5，有幾個限制和缺點，包括：

1. **.NET 集合轉換過程耗費資源：**引擎在將 .NET 集合轉換到原生 Python 清單時，執行的是自動隱含的轉換。由於牽涉到資料的深層複製，因此這種方法的效能代價很高。此外，Python 清單的變更並未反映在原始 .NET 物件中。
2. **難以實作 .NET 類別介面：**在 CPython3 (PythonNet 2.5) 中，很難輕鬆使用 .NET 類別介面。
3. **出現方法過載的問題**
4. C# 運算子方法並未考慮**二進位和一元算術運算子**
5. **迭代錯誤**：某個錯誤導致 .NET 類別的所有例證都被視為可迭代，這在較新版本中已解決。
