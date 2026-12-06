<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'business_name',
    'owner_name',
    'category',
    'established_year',
    'location',
    'employee_count',
    'description',
    'main_product',
    'target_customers',
    'sales_area',
    'product_count',
    'products',
    'digital_channels',
    'legalities',
    'goals',
    'target_statement',
    'logo_path',
])]
class BusinessProfile extends Model
{
    protected function casts(): array
    {
        return [
            'established_year' => 'integer',
            'product_count' => 'integer',
            'products' => 'array',
            'digital_channels' => 'array',
            'legalities' => 'array',
            'goals' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
