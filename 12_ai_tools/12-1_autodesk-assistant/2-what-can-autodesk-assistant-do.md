# Autodesk Assistant でできること

Autodesk Assistant は多くの操作が実行可能で、ライブラリ ノード、DesignScript を含むコード ブロック、およびカスタムの Python ノードを利用します。また、色付きの領域やテキストを使用して、Dynamo スクリプトを整理し、注釈を付けることもできます。

### 基本的なリスト管理

Autodesk Assistant は、ともすれば反復的で面倒となる小規模の単純なタスクを自動化するのに最適です。この例では、Autodesk Assistant は点のリストを 2 つ作成した後、それらを 2 だけオフセットした線で接続します。
具体的なプロンプトは次のとおりです。「*点を 2 列に並べて互いに平行にして。各列に 10 個の点を配置して。次に、接続先の点を 2 つずらして、点同士を線で接続して。*」



### デバッグ

Autodesk Assistant を使用して、Dynamo スクリプトで発生する可能性のある警告やエラーをデバッグしたり、解決できます。次のスクリプトでは、**List.GetItemAtIndex** ノードで予期される入力タイプが一致していないことが分かります。 



このインスタンスでは、Autodesk Assistant を使用して、スクリプトのデバッグと入力に関する問題の修正が行われました。具体的なプロンプトは、「キャンバス上の警告を修正して。」でした。**



Autodesk Assistant により、数値また整数が使用されるべきところに文字列が入力されていることが特定され、この問題が修正されました。

### ジオメトリ

Autodesk Assistant は複雑なジオメトリを作成でき、指定されたクエリーに沿うよう可能な限り最善を尽くします。望ましい結果を得るには、簡潔な指示が鍵となります。この例では、Autodesk Assistant は、直径が 1 から 1 単位ずつ大きくなる球体を 10 個作成するよう求められています。球体は上向きのらせん状に配置します。具体的なプロンプトは次のとおりです。「直径が 1 から 1 単位ずつ大きくなる球体を 10 個作成して。**それらを上向きに伸びるらせん状に配置して。」

![](../../.gitbook/assets/AA_Geom_query.jpg)


Autodesk Assistant は、ここで作成されたジオメトリで分かるように、この要求に沿うよう最善を尽くします。
![](<../../.gitbook/assets/AA_Geom_geometry.jpg>)


Autodesk Assistant は、ノード、カスタム コード ブロック、Python ノードを生成することができますが、指定がなければコード ブロックを生成する傾向があります。

![](<../../.gitbook/assets/AA_Geom_script.jpg>)

要求に応じて、Autodesk Assistant は、希望する特定のメソッドを優先使用するようにスクリプトを書き直しできます。

![](../../.gitbook/assets/AA_Geom_script_rewrite.jpg)

スクリプトは必要に応じて書き直されます。

![](../../.gitbook/assets/AA_Geom_script_nodes.jpg)

ただし、特に最初から特定の変数が指定されていない場合、結果はわずかに異なる可能性があります。

![](../../.gitbook/assets/AA_Geom_script_results.jpg)

前述のように、必要に応じて Autodesk Assistant で Python ノードを作成することもできます。

![](../../.gitbook/assets/AA_Geom_script_CodeRequest.jpg)

Autodesk Assistant は、要求された形式でスクリプトを再度書き直しますが、その結果は再びわずかに変動する可能性があります。

![](../../.gitbook/assets/AA_Geom_script_CodeResults.jpg)

### データの操作

 Autodesk Assistant は、Revit ノードを使用して Dynamo ファイルにアタッチされた Revit ドキュメントを検索し、Revit モデルに関する情報を抽出できます。この具体例では、サンプルの Revit プロジェクトがプログラムにロードされており、Autodesk Assistant を使用してモデルに関するクエリーが実行されます。 

![](../../.gitbook/assets/AA_Data_sampleProject.jpg)

ここでのプロンプトは、「このモデルで厚さが 200 mm 未満のすべての壁の長さ合計を取得して。」でした**。ご覧のとおり、Autodesk Assistant はスクリプトを使用してモデルについて要求された情報を収集し、それを Autodesk Assistant のチャット ウィンドウ内に表示しました。

![](../../.gitbook/assets/AA_Data_Results.jpg)

また必要に応じて、このスクリプトを取得して他のモデルに適用することもできます。

![](../../.gitbook/assets/AA_Data_Script.jpg)

### 検索機能

> 1. Autodesk Assistant は、Web を使用して既に他の場所に存在する可能性のあるスクリプトを検索し、それらをキャンバスに再作成したりコピーすることができます。



### 実世界の参照

Autodesk Assistant はインターネットにアクセスできるため、既存の建物や形状を再現するために、実世界の参照を検索できます。この例では、Autodesk Assistant は、ロンドンの象徴的な Gherkin (ガーキン)ビル(30 St Mary Axe としても知られる)に一致するジオメトリ形状を作成するよう求められています。 

![](../../.gitbook/assets/AA_Search_Gherkin.jpg)

簡略化のために、プロンプトは完全な Revit 要素ではなく単にジオメトリ形状を作成することでした。
この場合のプロンプトは次の通りです。「ロンドンの 30 st mary axe としても知られるガーキン ビルを再現するスクリプトを作成して。**今のところ、そのスクリプトではジオメトリを作成するだけでよく、Revit 要素はまだ必要ない。」

![](../../.gitbook/assets/AA_Search_Script.jpg)

![](../../.gitbook/assets/AA_Search_Geometry.jpg)

ご覧のとおり、ジオメトリは正確な形状と完全には一致しておらず、正しい方向にするためにいくつかの追加ノードが必要です。 

![](../../.gitbook/assets/AA_Search_FlipScript.jpg)

しかし、形状を反転させると、ガーキン ビルの形状にいくらか似ており、特に微調整が可能な入力があることを考慮すると、ガーキンとして認識できる形状にするのは難しくありません。 

![](../../.gitbook/assets/AA_Search_FlipGeometry.jpg)