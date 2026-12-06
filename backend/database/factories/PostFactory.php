<?php

namespace Database\Factories;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Post>
 */
class PostFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'type' => Post::TYPE_INFO,
            'title' => fake()->sentence(6),
            'body' => fake()->paragraph(),
            'category' => null,
            'service_category_id' => null,
            'professional_service_id' => null,
            'skills' => [],
            'budget' => null,
            'deadline' => null,
            'mode' => null,
            'image_path' => null,
            'meta' => null,
        ];
    }
}
