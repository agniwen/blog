import { IconAlertCircle, IconRefresh } from '@tabler/icons-react';
import { type ErrorComponentProps, Link, useRouter } from '@tanstack/react-router';

import { Button } from '~/components/ui/button';

function getErrorMessage(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message: unknown }).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }
  return null;
}

export function PageError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const detail = import.meta.env.DEV ? getErrorMessage(error) : null;

  const handleRetry = () => {
    void router.invalidate();
    reset();
  };

  return (
    <main className='mx-auto flex min-h-svh max-w-2xl items-center justify-center px-6 py-16'>
      <div className='flex w-full max-w-sm flex-col items-center text-center'>
        <IconAlertCircle className='size-7 text-muted-foreground' stroke={1.5} aria-hidden='true' />
        <h1 className='mt-4 text-xl font-medium tracking-tight text-foreground'>页面加载失败</h1>
        <p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
          加载内容时遇到了一点意外，可以重试一次或返回首页。
        </p>
        {detail ? (
          <p className='mt-4 max-w-full rounded-lg border border-border bg-muted/40 px-3 py-2 font-mono text-xs break-words text-muted-foreground'>
            {detail}
          </p>
        ) : null}
        <div className='mt-6 flex items-center gap-2.5'>
          <Button onClick={handleRetry}>
            <IconRefresh className='size-4' stroke={1.75} aria-hidden='true' />
            重试
          </Button>
          <Button render={<Link to='/' />} variant='secondary'>
            返回首页
          </Button>
        </div>
      </div>
    </main>
  );
}
