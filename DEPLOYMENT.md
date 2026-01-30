# Vercelデプロイ手順書

このドキュメントでは、Lumeris Ballet Dashboardを Vercel にデプロイする手順を説明します。

## 前提条件

- ✅ Vercelアカウントを作成済み
- ✅ GitHubアカウントを作成済み
- ✅ GitHubとVercelを連携済み

---

## ステップ1: GitHubリポジトリの作成

### 1-1. GitHub CLIでログイン

ターミナルで以下のコマンドを実行してください:

```bash
gh auth login
```

ブラウザが開くので、GitHubアカウントでログインしてください。

### 1-2. リポジトリ作成とプッシュ

プロジェクトディレクトリで以下を実行:

```bash
cd /home/ubuntu/lumeris-dashboard
git init
git add .
git commit -m "Initial commit: Lumeris Ballet Dashboard"
gh repo create lumeris-dashboard --private --source=. --push
```

これで、GitHubに `lumeris-dashboard` という名前のプライベートリポジトリが作成され、コードがプッシュされます。

---

## ステップ2: Vercelプロジェクトの作成

### 2-1. Vercelにログイン

https://vercel.com にアクセスして、GitHubアカウントでログインしてください。

### 2-2. 新規プロジェクトをインポート

1. Vercelダッシュボードで **「Add New...」** → **「Project」** をクリック
2. **「Import Git Repository」** セクションで、`lumeris-dashboard` を選択
3. **「Import」** をクリック

### 2-3. プロジェクト設定

以下の設定を行います:

- **Project Name**: `lumeris-dashboard` (デフォルトのまま)
- **Framework Preset**: `Other` (自動検出されない場合)
- **Root Directory**: `.` (デフォルトのまま)
- **Build Command**: `pnpm build`
- **Output Directory**: `dist`
- **Install Command**: `pnpm install`

### 2-4. 環境変数の設定

**「Environment Variables」** セクションで、以下の環境変数を追加してください:

**重要: まだ「Deploy」は押さないでください!**

---

## ステップ3: Vercel KV (Redis) の作成

### 3-1. Storageタブを開く

Vercelプロジェクトの設定画面で、上部メニューの **「Storage」** タブをクリックします。

### 3-2. KV Databaseを作成

1. **「Create Database」** をクリック
2. **「KV」** を選択
3. Database Nameに `lumeris-kv` と入力
4. Regionは **「Singapore (sin1)」** を選択 (日本に近い)
5. **「Create」** をクリック

### 3-3. プロジェクトに接続

1. 作成したKVデータベースをクリック
2. **「Connect Project」** タブを開く
3. `lumeris-dashboard` プロジェクトを選択
4. **「Connect」** をクリック

これで、以下の環境変数が自動的に追加されます:
- `KV_URL`
- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`
- `KV_REST_API_READ_ONLY_TOKEN`

---

## ステップ4: デプロイ実行

### 4-1. デプロイ開始

Vercelプロジェクトの設定画面に戻り、**「Deploy」** ボタンをクリックします。

### 4-2. デプロイ完了を待つ

ビルドログが表示されます。数分待つと、デプロイが完了します。

### 4-3. URLを確認

デプロイが完了すると、以下のようなURLが表示されます:

```
https://lumeris-dashboard.vercel.app
```

このURLをブラウザで開いて、アプリが正常に動作するか確認してください。

---

## ステップ5: 動作確認

### 5-1. ログイン

1. デプロイされたURLにアクセス
2. 合言葉 `Lumeris0812` を入力してログイン

### 5-2. データ保存テスト

1. 月次データを編集
2. **「月次保存」** ボタンをクリック
3. ページをリロードして、データが保存されているか確認

### 5-3. 複数端末での確認

- スマホでアクセスして、レスポンシブデザインを確認
- PCとスマホで同じデータが表示されるか確認

---

## トラブルシューティング

### デプロイエラーが発生した場合

1. Vercelのビルドログを確認
2. 環境変数が正しく設定されているか確認
3. Vercel KVが正しく接続されているか確認

### ログインできない場合

- 合言葉が `Lumeris0812` であることを確認
- ブラウザのCookieが有効になっているか確認

### データが保存されない場合

- Vercel KVが正しく接続されているか確認
- Vercelの **「Storage」** タブで、KVデータベースの接続状態を確認

---

## 今後の運用

### コードの更新

ローカルで変更を加えた後、以下のコマンドでGitHubにプッシュすると、自動的にVercelにデプロイされます:

```bash
git add .
git commit -m "Update: 変更内容"
git push
```

### カスタムドメインの設定

Vercelの **「Settings」** → **「Domains」** から、独自ドメインを設定できます。

---

## サポート

問題が発生した場合は、以下を確認してください:

- [Vercel公式ドキュメント](https://vercel.com/docs)
- [Vercel KVドキュメント](https://vercel.com/docs/storage/vercel-kv)
- GitHubリポジトリのIssues
