<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<User> */
class UserFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->name(),
            'email' => fake()->unique()->safeEmail(),
            'password' => 'password',
            'department' => 'sales',
            'role' => 'member',
            'menus' => ['sales'],
            'own_only' => true,
            'can_view_portals' => true,
        ];
    }

    public function admin(): static
    {
        return $this->state(['role' => 'admin']);
    }

    public function designer(): static
    {
        return $this->state(['department' => 'design', 'menus' => ['design'], 'own_only' => false, 'can_view_portals' => false]);
    }

    public function content(string ...$positions): static
    {
        return $this->state(['department' => 'content', 'menus' => ['content'], 'positions' => $positions ?: ['ed'], 'own_only' => false, 'can_view_portals' => false]);
    }
}
