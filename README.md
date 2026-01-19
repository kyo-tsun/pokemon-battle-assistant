# ポケモン対戦支援AIエージェント

kiro-cliを使用したポケモン対戦支援システムです。日本語で質問すると、AIが適切なサブエージェントに処理を委譲して回答します。

## 機能

1. **ポケモン情報検索**: 種族値、タイプ、特性、技リスト（PokeAPI連携）
2. **ダメージ計算**: @smogon/calcによる正確なダメージ計算（レベル50、タイプ相性考慮）
3. **Wiki検索**: ポケモンWikiから技・特性の詳細仕様を検索
4. **確率計算**: 命中率、急所率、複合確率の計算
5. **キャッシュ管理**: 高速レスポンスのための自動キャッシュ

## アーキテクチャ

```mermaid
graph TD
    User[ユーザー] -->|日本語で質問| Main[pokemon-battle-assistant<br/>メインエージェント]
    
    Main -->|種族値・特性| Info[pokemon-info<br/>PokeAPI連携]
    Main -->|ダメージ計算| Calc[damage-calc<br/>@smogon/calc]
    Main -->|技・特性の仕様| Wiki[wiki-search<br/>ポケモンWiki]
    Main -->|確率計算| Prob[probability<br/>確率計算]
    
    Info -->|キャッシュ| Cache[cache-manager<br/>キャッシュ管理]
    Wiki -->|キャッシュ| Cache
    
    Calc -->|Node.js実行| Script[scripts/damage_calc.js]
    
    Info -->|API| PokeAPI[PokeAPI]
    Wiki -->|Web検索| PokemonWiki[ポケモンWiki]
    
    Cache -->|保存| CacheDir[.cache/pokemon/]
```

**6つのエージェント構成**（メイン1つ + サブ5つ）:

- `pokemon-battle-assistant`: メインエージェント（質問を適切なサブエージェントに振り分け）
- `cache-manager`: データキャッシュ管理
- `pokemon-info`: PokeAPI連携
- `wiki-search`: ポケモンWiki検索
- `probability`: 確率計算
- `damage-calc`: ダメージ計算

## 使用方法

### 前提条件

```bash
# Node.js 18以上が必要
node --version  # v18.20.4以上

# 依存関係のインストール
npm install
```

### メインエージェント（推奨）

```bash
kiro-cli chat --agent pokemon-battle-assistant
```

メインエージェントに日本語で質問すると、自動的に適切なサブエージェントに処理を委譲します。

**質問例**:
- "ガブリアスの種族値を教えて"
- "陽気ガブリアスのじしんで臆病サーフゴーに何ダメージ？"
- "アンコールはみがわりを貫通する？"
- "命中90%の技を2回当てる確率は？"

### 実行例

```bash
$ kiro-cli chat --agent .kiro/agents/pokemon-battle-assistant.json

> ガブリアスの種族値を教えて

ガブリアスの種族値:
- HP: 108
- こうげき: 130
- ぼうぎょ: 95
- とくこう: 80
- とくぼう: 85
- すばやさ: 102

タイプ: ドラゴン/じめん
特性: すながくれ / さめはだ（隠れ特性）

> 陽気ガブリアスのじしんで臆病サーフゴーに何ダメージ？

252 Atk Garchomp Earthquake vs. 252 HP Gholdengo: 85-100 (48.6 - 57.1%)
確定2発です。

> アンコールはみがわりを貫通する？

はい、アンコールはみがわりを貫通します。
音技ではありませんが、対象の行動を縛る技のため、みがわりの影響を受けません。
```

### 個別エージェントの使用

個別のサブエージェントを直接使用することもできます：

```bash
# ポケモン情報検索
kiro-cli chat --agent .kiro/agents/pokemon-info.json

# ダメージ計算
kiro-cli chat --agent .kiro/agents/damage-calc.json

# Wiki検索
kiro-cli chat --agent .kiro/agents/wiki-search.json

# 確率計算
kiro-cli chat --agent .kiro/agents/probability.json
```

### 各エージェントの入力形式

#### ポケモン情報検索（pokemon-info）

日本語で質問してください：
```
> ガブリアスの種族値を教えて
> カイリューの特性は？
> サーフゴーが覚える技を教えて
```

#### ダメージ計算（damage-calc）

日本語で質問してください（ポケモン名・技名は自動で英語に変換されます）：
```
> 陽気ガブリアスのじしんで臆病サーフゴーに何ダメージ？
> いじっぱりカイリューのしんそくでHぶっぱサーフゴーは何発？
```

**注意**: レベル50同士、タイプ相性を考慮した計算を行います。

#### Wiki検索（wiki-search）

日本語で質問してください：
```
> アンコールはみがわりを貫通する？
> ふういんの効果を教えて
> トリックルームの優先度は？
```

#### 確率計算（probability）

日本語で質問してください：
```
> 命中90%の技を2回当てる確率は？
> 3回中1回以上当たる確率は？
> 急所に当たる確率は？
```

## ディレクトリ構造

```
pokemon/
├── .kiro/
│   ├── agents/              # サブエージェント定義
│   └── steering/            # ステアリングファイル
├── .cache/pokemon/          # キャッシュデータ
├── scripts/
│   └── damage_calc.js       # ダメージ計算スクリプト
├── config.json              # 設定ファイル
└── package.json             # Node.js依存関係
```

## 技術スタック

- **kiro-cli**: エージェントフレームワーク
- **@smogon/calc**: ダメージ計算ライブラリ
- **PokeAPI**: ポケモンデータAPI
- **Node.js 18+**: ダメージ計算実行環境

## キャッシュ戦略

- ポケモンデータ: 7日間
- Wiki情報: 24時間
- ダメージ計算: キャッシュなし（毎回計算）

## 設定

`config.json`でキャッシュTTL、APIエンドポイント、レート制限を設定できます。

## 開発

### 新しいエージェントの追加

1. `.kiro/agents/`に新しいエージェント定義を作成
2. 入力形式、出力形式、処理手順を記述
3. `kiro-cli chat --agent`でテスト

### キャッシュのクリア

```bash
rm -rf .cache/pokemon/*
```

## ライセンス

ISC
