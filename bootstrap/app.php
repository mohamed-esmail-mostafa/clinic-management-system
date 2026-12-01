<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Illuminate\Validation\ValidationException;
use Illuminate\Auth\AuthenticationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn(Request $request) => $request->is('api/*') || $request->expectsJson(),
        );



        // extra code
        $exceptions->render(function (Throwable $e, Request $request) {

            // Don't interfere with API responses
            if ($request->is('api/*') || $request->expectsJson()) {
                return null;
            }

            // Keep normal Laravel validation and authentication
            if (
                $e instanceof ValidationException ||
                $e instanceof AuthenticationException
            ) {
                return null;
            }

            $status = $e instanceof HttpExceptionInterface
                ? $e->getStatusCode()
                : 500;

            return match ($status) {

                404 => Inertia::render('errors/404')
                    ->toResponse($request)
                    ->setStatusCode(404),

                403 => Inertia::render('errors/403')
                    ->toResponse($request)
                    ->setStatusCode(403),

                419 => redirect()
                    ->back()
                    ->with('error', 'Your session has expired. Please try again.'),

                500 => redirect()
                    ->back()
                    ->with('error', 'Something went wrong. Please try again.'),

                default => null,
            };
        });
    })->create();
