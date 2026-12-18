# 使用 Python3

### 简介<a href="#introduction" id="introduction"></a>

随着 [Dynamo 4.0 的发布](https://dynamobim.org/dynamo-core-4-0-release/)，Dynamo 团队表示 Dynamo_PythonNet3 是适用于 Dynamo 的新 Python 引擎，基于 CPython 3.11 和 Python.NET v3 库。此更改是 Dynamo 中 Python 脚本持续发展的一个重要时刻。与之前的 CPython3 实现（基于 PythonNet 2.5）相比，PythonNet3 的引入标志着一个里程碑。虽然后者可能由于在 .NET 生态系统中缺乏灵活性而令人沮丧，但 PythonNet3 有效地弥合了这些差距。

这个新引擎成功地完成了调和两个世界的艰巨任务：它提供了与 IronPython 相媲美的互操作性，同时最终解锁了对现代 Python 生态系统及其强大的、基于 C 的库（NumPy、Pandas 等）的访问。

对于仍然依赖 IronPython 2.7 的开发人员来说，现在正是移植的好时机。除了 PythonNet3 的技术优势之外，继续使用旧引擎还会带来真正的风险：

* 技术过时：Python 2.7 已达到其寿命终止，不再提供维护。
* 安全性：存在永远不会修补的已知漏洞（例如 urllib2）。
* 限制：完全无法使用现代 PyPI 软件包。
* 未来的不确定性：与未来版本的 .NET (9+) 的兼容性越来越不确定。

下面详细介绍了主要变化、采用 PythonNet3 的好处以及常见移植障碍的解决方案。

进一步推荐阅读 Trygve Wastvedt 的这篇[早期博文](https://dynamobim.org/pythonnet3-a-new-dynamo-python-to-fix-everything/)。

因此，进行了以下移植：

IronPython2 -> IronPython3 -> PythonNet3

![分布](../../.gitbook/assets/distribution.gif)

| **功能**   | **IronPython 2.7**             | **IronPython 3**       |       **Python.NET 2.5.x (alias CPython3)**  | **Python.NET 3.x**|
| -------------- | -------------------------------|----------------------- | --------------                               | ------------------ |
| 主要概念 | 在 .NET 上实现 Python（使用 DLR）|在 .NET 上实现 Python（使用 DLR）| CPython 网关 | CPython 网关  |
| Python 版本| Python 2.7 | Python 3.4（当前版本）  | Python 2.7、Python 3.5 - 3.9  | Python 3.7+（现代） |
| .NET 支持|  .NET Framework 和 .Net Core/.NET 6/7/8：与未来版本的 .NET 的兼容性不确定 | .NET Framework 和 .NET Core/.NET 5+ |.NET Framework（主要）  | .NET Framework 和 .NET Core/.NET 5+  |
| 库兼容性     |**弱**。与使用 C 扩展的 Python 库不兼容。|**弱**。与 v2.7 相同的基本限制。| **非常好**。访问整个 CPython 生态系统。| **非常好**。访问整个现代 PyPI 生态系统（NumPy、Pandas 等） 
| 性能     | 适合纯 .NET 互操作性 |适合纯 .NET 互操作性   | 取决于 CPython。用于调用的极少开销。 |取决于 CPython。调用略有开销，但已高度优化 |
| Python 项目状态     |**已废弃**。不再积极维护。 |**活动**。现代版本和建议的版本（如果选择 IronPython） |**已废弃**。已替换为版本 3.x。 | **活动**。Python/.NET 互操作性行业标准。|

### 对以前的 CPython3 引擎的观察结果
以前的 CPython3 引擎基于 PythonNet 2.5，有一些限制和缺点，包括：

1. **成本高昂的 .NET 集合转换：**该引擎执行了 .NET 集合到本地 Python 列表的自动隐式转换。这种方法需要对数据做深拷贝，因此性能开销较大。此外，对 Python 列表的更改未反映在原始 .NET 对象中。
2. **实现 .NET 类接口的难度：**在 CPython3 (PythonNet 2.5) 中，无法轻松使用 .NET 类接口。
3. **方法重载的问题**
4. **二元和一元算术运算符**未针对 C# 运算符方法处理。
5. **迭代错误**：有一个错误导致 .NET 类的所有实例都被视为可迭代，这已在更高版本中得到解决。
