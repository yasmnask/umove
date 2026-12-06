<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['slug', 'label', 'status', 'sort_order'])]
class AssessmentDimension extends Model
{
    use HasFactory;

    public function indicators(): HasMany
    {
        return $this->hasMany(AssessmentIndicator::class)->orderBy('sort_order');
    }
}
