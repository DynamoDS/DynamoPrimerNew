# Dynamo 4.x 用のパッケージと Dynamo ライブラリを更新する

### はじめに <a href="#introduction" id="introduction"></a>

このセクションでは、グラフ、パッケージ、ライブラリを Dynamo 4.x に移行する際、発生する可能性のある問題について説明します。Dynamo 4.0 では、次の機能が導入されています。

* パフォーマンスの大幅改善
* 安定性の向上とバグ修正のための更新
* codebase の最新化
* 1.x で廃止とマークされていた API の削除
* .NET 8 から .NET 10 への主要なランタイム更新
* PythonNet 3 がすべての新しい Python ノードの既定の Python エンジンになった

.NET 10 の移行作業により、2026 年 11 月の .NET 8 のサポート終了に先立ち、Dynamo が Microsoft のテクノロジー ロードマップとの整合性を維持することが保証されます。

Dynamo 4.0 を起動すると、.NET 10 に更新するように求められます(まだ更新していない場合)。パッケージ作成者は、完全な互換性を確保するために、.NET 10 をターゲットとするようにプロジェクトを更新する必要があります。

Dynamo 4.0+ で作成されたすべての新しい Python ノードは、PythonNet3 で開始されます。下位互換性について心配する必要はありません。マルチバージョンのショップ(Revit や Civil 3D の 2025/2026 など)で作業する場合は、互換性を維持するために Dynamo 3.3 ～ 3.6 に PythonNet3 Engine パッケージをインストールしてください。詳細については、[こちら](https://dynamobim.org/dynamo-core-4-0-release/)を参照してください。

1.x で廃止のマークが付けられていた API とノードは、Dynamo 4.0 で削除されました。変更の完全なリストは、[こちら](https://github.com/DynamoDS/Dynamo/wiki/API-Changes-in-Dynamo-4.0.0)で参照できます。

## パッケージの互換性 <a href="#package-compatibility" id="package-compatibility"></a>

### Dynamo 2.x および 3.x パッケージを Dynamo 4.x で使用する 
Dynamo 4.x は .NET 10 ランタイムで実行されるようになったため、Dynamo 2.x 用にビルドされたパッケージ(*.NET48 を使用*)、および Dynamo 3.x 用にビルドされたパッケージ(*.NET 8 を使用*)の Dynamo 4.x での動作は保証されていません。4.0 より前の Dynamo バージョンからパブリッシュされたパッケージを Dynamo 4.x でダウンロードしようとすると、そのパッケージが旧バージョンの Dynamo からパブリッシュされたものであることを示す警告が表示されます。

**これは、パッケージが機能しないということではありません。**単に互換性の問題が発生する可能性があるという警告です。通常は、Dynamo 4.x 専用に作成された新しいバージョンがあるかどうかを確認することをお勧めします。

パッケージを読み込む際にも Dynamo ログ ファイルでこのような警告が表示されることがあります。すべてが正しく動作している場合は、警告を無視することができます。

### Dynamo 2.x で Dynamo 4.x パッケージを使用する 

Dynamo 4.x 用にビルドされたパッケージ(_.Net 10 を使用_)が Dynamo 2.x で動作する可能性は極めて低いです。また、Dynamo 4.x 用にビルドされたパッケージを Dynamo 2.x にインストールしようとすると、次の警告が表示されます。

![パッケージの互換性に関する警告](../../.gitbook/assets/6-2-packages-new-version-compatibility-warning.png)

#### Dynamo 3.x で Dynamo 4.x パッケージを使用する

Dynamo 4.x 用にビルドされたパッケージ(_.NET 10_ を使用)は、パッケージで使用されているすべての API が .NET 8 に存在する限り、Dynamo 3.x で動作する可能性があります。ただし、必ずうまく動作するという保証はありません。また、Dynamo 4.x 用にビルドされたパッケージを Dynamo 3.x でインストールしようとすると、次の警告が表示されます。

> [パッケージ名とバージョン]をインストールしてもよろしいですか?このバージョンが、ご使用の環境と互換性があるかどうかは検証されていません。期待どおりに動作する場合としない場合があります。

![パッケージの互換性に関する警告](<../../.gitbook/assets/package-version-incompatibility-warning.jpg>)

### NET10 におけるカスタム アイコン
Dynamo は現在、.NET10.0 ランタイムを使用してビルドされているため、NET10 ランタイム の変更に伴い、アイコン パッケージに関する Dynamo のメカニズムが更新されました。.resx ファイルに埋め込まれたビットマップ アイコンはサポートされなくなりました。推奨されるオプションは埋め込み Byte[]です

**以前の埋め込みリソース形式**
```xml
  <assembly alias="System.Drawing" name="System.Drawing, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b03f5f7f11d50a3a" />
  <data name="DefaultIcon" type="System.Drawing.Bitmap, System.Drawing" mimetype="application/x-microsoft.net.object.bytearray.base64">
    <value>
        iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAABGdBTUEAALGPC/xhBQAAABl0RVh0U29m
        dHdhcmUAQWRvYmUgSW1hZ2VSZWFkeXHJZTwAAALySURBVFhH7ZTvS1NRGMfvXyD+A4LQy8DeGCj5Y7Ql
        rTcb2MyZ6Zxpxpx3bnkn6uwi/pizXGqm27w5qcS5u81+QHrRdIGRFk43RcNUEvSFiRcsQSJZzxlHsde7
        vhD2gS/3Puc8l+/3nMM9RIwYMc4NP8SZ8SAdiPbIKuWWW12JeOrsweb8pjhzDJ7WTXHGkUtOhSEED5oE
        0aCzC4VX7sMlsZGZkrctSV/3y8rug6kKZCVr3h4pewNhBRPiQTRuFQYwp9clYisuiVBKUupqevIXXiqx
        gVKznUsa0AooA8xFyt65DXiqcHv0fEu7bFySynlXdh1abSIKAGKROVdKDd7sD/FZnkU5bieQOehkx6IG
        zAzBq+KJGZl6uzvHEnbI646mRNKdxkI7nd8b2Oow9WxpmCE1bieUtvl+2cvQa1xGDwqAhFYMsk5fkxs/
        ZYiC6sfTv0vN/rl2jTXMFWh5m6JlspocDuTaAn+ujAZPjixqjgOgdxRiJ0vk69RZ9nKYJQ6NJU8FlQ2W
        HjtXYJi90/11/4YrRMFYB5oThNMBEG31/c1lnR8PXhgepaIaBUgZD+qLemZnumodExAyAcbeRJqF4HQA
        WPVFpX3h+/vconl0HMhMMs6l5Y28WifdTfs1bPnPdkfJYhY3NhX5WAiOA4B5HNp2upZhoWaHmvOrnz4r
        DlCeyv1yd9sa5SOlRp82zuTSmCk39Qt/Hj2nAjC3ndNcg7OkC3QAZp8b7PSw2uE/VA2MOXB7BJNL+xe/
        Rg8yf65XzZPDzWBasWK2q33jivQRvCPLT+r7+rwGas3xsPEC6gfzS4IGcBcrjFUstVfl1eehGgJFLiIw
        R4r8bqPlFeahOt1yk7OCA/NdUCEaFwQwp0H/XcVWsnUXzLl7gwMJcBR3QVy1V7taw2pb0A7gVmEAcx3o
        5GolW99pShnvoZ41cWC8BWJA1/G08IB5PIg3uE0f0E48cNeGKa9uAa88AbedLTgE2gma8hiS8HCMGDHO
        OwTxD3r4nexvPxELAAAAAElFTkSuQmCC
</value>
```

**.NET 10 の埋め込みリソース形式**

```xml
  <assembly alias="System.Windows.Forms" name="System.Windows.Forms, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089" />
  <data name="DefaultCustomNode.Large" type="System.Resources.ResXFileRef, System.Windows.Forms">
    <value>Resources\DefaultCustomNode.Large.png;System.Byte[], mscorlib, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089</value>
```
詳細については、「[ノード アイコンの移行](<4-migrating-node-icons.md>)」を参照してください

ベスト プラクティスは、.csproj を変更して、プロジェクトを .NET 8 と .NET 10 の両方にマルチターゲット化することです。

```xml
<TargetFrameworks>net8.0;net10.0</TargetFrameworks>
```

これにより、次を実現できます。

* .NET 8 でも Revit でホストされている Dynamo バージョンをサポートする
* .NET 10 でスタンドアロン Dynamo 4.x との互換性を維持する
