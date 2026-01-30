import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { Activity } from 'lucide-react';

export default function Login() {
  const [passphrase, setPassphrase] = useState('');
  const utils = trpc.useUtils();
  const loginMutation = trpc.passphraseAuth.login.useMutation({
    onSuccess: async (data) => {
      if (data.success && data.token) {
        // トークンをlocalStorageに保存
        localStorage.setItem('lumeris_auth_token', data.token);
        toast.success(data.message);
        // 認証状態キャッシュを無効化して再フェッチ
        await utils.passphraseAuth.checkAuth.invalidate();
      } else {
        toast.error(data.message || 'ログインに失敗しました');
      }
    },
    onError: (error) => {
      toast.error('ログインに失敗しました');
      console.error(error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim()) {
      toast.error('合言葉を入力してください');
      return;
    }
    loginMutation.mutate({ passphrase });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto bg-indigo-600 p-4 rounded-2xl w-fit shadow-lg">
            <Activity size={32} className="text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">Lumeris Ballet Dashboard</CardTitle>
          <CardDescription className="text-base">
            バレエ教室 財務経営ダッシュボード
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="passphrase" className="text-sm font-medium text-slate-700">
                合言葉を入力してください
              </label>
              <Input
                id="passphrase"
                type="password"
                placeholder="合言葉"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                className="text-base"
                autoFocus
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? 'ログイン中...' : 'ログイン'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
