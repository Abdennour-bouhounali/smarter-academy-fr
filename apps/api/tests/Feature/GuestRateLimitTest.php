<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\Route as Routes;
use Tests\TestCase;

/** Un visiteur sans compte : lire des pages ne doit jamais user les essais de connexion. */
class GuestRateLimitTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_visitor_who_reads_many_pages_can_still_sign_in_and_register(): void
    {
        $user = User::factory()->create(['password' => 'password123']);
        for ($i = 0; $i < 25; $i++) {
            $this->getJson('/api/v1/registration')->assertOk();
            $this->getJson('/api/v1/content/availability/public')->assertOk();
            $this->getJson('/api/v1/billing/status')->assertOk();
        }

        $this->postJson('/api/v1/auth/login', ['email' => $user->email, 'password' => 'password123'])->assertOk();
        $this->assertNotSame(429, $this->postJson('/api/v1/auth/register', [])->status());
        $this->assertNotSame(429, $this->postJson('/api/v1/auth/password/forgot', ['email' => $user->email])->status());
    }

    public function test_sign_in_attempts_are_still_limited_and_do_not_block_the_pages(): void
    {
        for ($i = 0; $i < 6; $i++) {
            $this->assertNotSame(429, $this->postJson('/api/v1/auth/login', ['email' => 'x@example.com', 'password' => 'faux'])->status());
        }
        $this->postJson('/api/v1/auth/login', ['email' => 'x@example.com', 'password' => 'faux'])->assertStatus(429);
        $this->getJson('/api/v1/registration')->assertOk();
        $this->assertNotSame(429, $this->postJson('/api/v1/auth/register', [])->status());
    }

    /** Un `throttle:n,m` sans nom partage sa clé avec toutes les autres routes publiques : refusé ici, route par route. */
    public function test_every_public_route_names_its_own_counter(): void
    {
        $shared = collect(Routes::getRoutes()->getRoutes())
            ->reject(fn (Route $route) => in_array('auth:sanctum', $route->gatherMiddleware(), true))
            ->filter(fn (Route $route) => collect($route->gatherMiddleware())
                ->contains(fn ($name) => is_string($name) && preg_match('/^throttle:\d+,\d+$/', $name)))
            ->map(fn (Route $route) => implode('|', $route->methods()).' '.$route->uri())
            ->values()->all();

        $this->assertSame([], $shared);
    }
}
