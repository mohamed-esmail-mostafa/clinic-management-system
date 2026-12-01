
import useImport from '@/hooks/use-import';
import { router } from '@inertiajs/react';
import { ArrowLeft, Home, FileQuestion } from 'lucide-react';


export default function NotFound() {
    const {  isRtl, tErrors } = useImport();

    const handleGoBack = () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            router.visit('/');
        }
    };

    return (
        <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12"
        >
            {/* Background decoration */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted/60 blur-3xl" />
            </div>

            <div className="relative w-full max-w-lg text-center">

                {/* Icon */}
                <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-3xl border border-border bg-muted/50 shadow-sm">
                    <FileQuestion
                        size={44}
                        strokeWidth={1.5}
                        className="text-muted-foreground"
                    />
                </div>

                {/* Error code */}
                <div className="mb-3">
                    <span className="text-8xl font-black tracking-tighter text-foreground/10">
                        404
                    </span>
                </div>

                {/* Content */}
                <div className="space-y-3">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">
                        {tErrors('404_title')}
                    </h1>

                    <p className="mx-auto max-w-sm text-base leading-7 text-muted-foreground">
                        {tErrors('404_description')}
                    </p>
                </div>

                {/* Actions */}
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <button
                        onClick={handleGoBack}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98] sm:w-auto"
                    >
                        <ArrowLeft
                            size={17}
                            className={isRtl ? 'rotate-180' : ''}
                        />
                        {tErrors('go_back')}
                    </button>

                    <button
                        onClick={() => router.visit('/')}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:w-auto"
                    >
                        <Home size={17} />
                        {tErrors('back_home')}
                    </button>
                </div>

                {/* Footer */}
                <div className="mt-12 border-t border-border/60 pt-6">
                    <p className="text-xs text-muted-foreground">
                        {tErrors('error_reference')} · 404
                    </p>
                </div>
            </div>
        </div>
    );
}
