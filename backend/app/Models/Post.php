<?php

namespace App\Models;

use Database\Factories\PostFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'type',
    'title',
    'body',
    'category',
    'service_category_id',
    'professional_service_id',
    'skills',
    'budget',
    'deadline',
    'mode',
    'image_path',
    'meta',
])]
class Post extends Model
{
    /** @use HasFactory<PostFactory> */
    use HasFactory;

    public const TYPE_INFO = 'info';

    public const TYPE_PROMO = 'promo';

    public const TYPE_NEED = 'need';

    public const TYPE_SERVICE = 'service';

    public const MODE_REMOTE = 'remote';

    public const MODE_ONSITE = 'onsite';

    public const MODE_HYBRID = 'hybrid';

    protected function casts(): array
    {
        return [
            'skills' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function serviceCategory(): BelongsTo
    {
        return $this->belongsTo(ServiceCategory::class);
    }

    public function professionalService(): BelongsTo
    {
        return $this->belongsTo(ProfessionalService::class);
    }
}
