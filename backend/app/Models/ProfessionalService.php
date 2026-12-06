<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'professional_profile_id',
    'service_category_id',
    'title',
    'description',
    'skills',
    'active',
    'sort_order',
])]
class ProfessionalService extends Model
{
    protected function casts(): array
    {
        return [
            'skills' => 'array',
            'active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function professionalProfile(): BelongsTo
    {
        return $this->belongsTo(ProfessionalProfile::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ServiceCategory::class, 'service_category_id');
    }
}
